import type {Express} from 'express';
import {randomInt,timingSafeEqual} from 'node:crypto';
import {pool} from './db';
import {getCurrentUser} from './auth';
import {PRIZES,MILESTONES,REWARD_RULES_VERSION,eligiblePrizes,totalWeight,selectReward,weekKey,validWeek,shiftDate} from '../shared/rewards';

export async function finalizeWeeklyReport(id:number,now=new Date()){
 const client=await pool.connect();
 try{
  await client.query('BEGIN');
  const result=await client.query('SELECT *,week_start::text AS week FROM sb_weekly_reports WHERE id=$1 FOR UPDATE',[id]);
  const report=result.rows[0];
  if(!report||report.processed_at||report.status!=='approved'||report.week>=weekKey(now)){
   await client.query('ROLLBACK');return false;
  }
  const prizes=eligiblePrizes(report.tokens);
  if(prizes.length){
   const prize=selectReward(report.tokens,randomInt(totalWeight(prizes)));
   await client.query(`INSERT INTO sb_weekly_draws(user_id,week_start,report_id,tokens,prize_id,prize_label,rules_version,eligible_prizes)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT(user_id,week_start) DO NOTHING`,
    [report.user_id,report.week,id,report.tokens,prize.id,prize.label,REWARD_RULES_VERSION,JSON.stringify(prizes)]);
   // Read the committed candidate, even if a duplicate request already created it.
   const draw=await client.query('SELECT prize_id,prize_label FROM sb_weekly_draws WHERE user_id=$1 AND week_start=$2',[report.user_id,report.week]);
   await client.query(`INSERT INTO sb_reward_claims(user_id,week_start,reward_key,label) VALUES($1,$2,'wheel',$3) ON CONFLICT DO NOTHING`,[report.user_id,report.week,draw.rows[0].prize_label]);
  }
  for(const milestone of MILESTONES){
   if(report.tokens<milestone.threshold)continue;
   await client.query('INSERT INTO sb_reward_claims(user_id,week_start,reward_key,label) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING',[report.user_id,report.week,`milestone:${milestone.id}`,milestone.label]);
  }
  await client.query('UPDATE sb_weekly_reports SET processed_at=NOW() WHERE id=$1',[id]);
  await client.query('COMMIT');return true;
 }catch(error){await client.query('ROLLBACK').catch(()=>{});throw error;}
 finally{client.release();}
}
export function registerRewardCron(app:Express){
 app.get('/api/cron/weekly-rewards',async(req,res)=>{
  res.set('Cache-Control','private, no-store');
  const secret=process.env.CRON_SECRET,actual=req.headers.authorization||'';
  const expected=secret?`Bearer ${secret}`:'';
  if(!secret||Buffer.byteLength(actual)!==Buffer.byteLength(expected)||!timingSafeEqual(Buffer.from(actual),Buffer.from(expected)))return res.status(401).json({error:'Unauthorized'});
  try{
   const pending=await pool.query("SELECT id FROM sb_weekly_reports WHERE status='approved' AND processed_at IS NULL AND week_start<$1::date ORDER BY week_start LIMIT 100",[weekKey()]);
   let completed=0;for(const row of pending.rows)if(await finalizeWeeklyReport(Number(row.id)))completed++;
   res.json({completed});
  }catch{res.status(503).json({error:'Weekly processing incomplete; retry is safe'});}
 });
}
async function modelFor(user:ReturnType<typeof getCurrentUser>){
 if(user.role==='model')return {id:user.id,username:user.username};
 const result=await pool.query("SELECT id,username FROM profiles WHERE role='model' ORDER BY created_at,id LIMIT 1");
 return result.rows[0]||null;
}
export function registerRewardRoutes(app:Express){
 app.get('/api/rewards',async(req,res)=>{
  try{
   const user=getCurrentUser(req),model=await modelFor(user),currentWeek=weekKey();
   if(!model)return res.status(409).json({error:'Associez un profil modèle à cet espace.'});
   const [reports,draws,claims]=await Promise.all([
    pool.query('SELECT *,week_start::text AS week FROM sb_weekly_reports WHERE user_id=$1 ORDER BY week_start DESC LIMIT 26',[model.id]),
    pool.query('SELECT *,week_start::text AS week FROM sb_weekly_draws WHERE user_id=$1 ORDER BY week_start DESC LIMIT 26',[model.id]),
    pool.query('SELECT *,week_start::text AS week FROM sb_reward_claims WHERE user_id=$1 ORDER BY week_start DESC,id DESC LIMIT 100',[model.id]),
   ]);
   res.json({model,currentWeek,previousWeek:shiftDate(currentWeek,-7),reports:reports.rows,draws:draws.rows,claims:claims.rows,prizes:PRIZES,milestones:MILESTONES,source:'manual',timezone:'Europe/Paris'});
  }catch{res.status(503).json({error:'Vos objectifs sont temporairement indisponibles.'});}
 });
 app.put('/api/rewards/report',async(req,res)=>{
  try{
   const user=getCurrentUser(req),model=await modelFor(user),{week,tokens}=req.body;
   if(!model)return res.status(409).json({error:'Profil modèle manquant.'});
   if(typeof week!=='string'||!validWeek(week)||week>weekKey()||week<shiftDate(weekKey(),-182)||!Number.isSafeInteger(tokens)||tokens<0||tokens>1e9)return res.status(400).json({error:'Indiquez une semaine valide et un total entier de jetons, positif ou nul.'});
   const result=await pool.query(`INSERT INTO sb_weekly_reports(user_id,week_start,tokens,status) VALUES($1,$2,$3,'submitted')
    ON CONFLICT(user_id,week_start) DO UPDATE SET tokens=$3,status='submitted',submitted_at=NOW()
    WHERE sb_weekly_reports.status<>'approved' AND sb_weekly_reports.processed_at IS NULL RETURNING *`,[model.id,week,tokens]);
   if(!result.rows.length)return res.status(409).json({error:'Ce bilan est déjà validé. Son résultat est conservé.'});
   res.json(result.rows[0]);
  }catch{res.status(503).json({error:'Le bilan n’a pas pu être enregistré.'});}
 });
 app.post('/api/admin/rewards/reports/:id/approve',async(req,res)=>{
  try{
   const user=getCurrentUser(req),id=Number(req.params.id);
   if(user.role!=='admin')return res.status(403).json({error:'Accès administrateur requis'});
   if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:'Bilan invalide'});
   const approved=await pool.query(`UPDATE sb_weekly_reports SET status='approved',approved_at=NOW(),approved_by=$2
    WHERE id=$1 AND status='submitted' AND week_start<$3::date RETURNING id`,[id,user.id,weekKey()]);
   if(!approved.rows.length){
    const existing=await pool.query("SELECT id FROM sb_weekly_reports WHERE id=$1 AND status='approved' AND week_start<$2::date",[id,weekKey()]);
    if(!existing.rows.length)return res.status(409).json({error:'Attendez la fin de la semaine avant de valider ce bilan.'});
   }
   await finalizeWeeklyReport(id);res.json({success:true});
  }catch{res.status(503).json({error:'Traitement incomplet. Réessayez : aucun second tirage ne sera créé.'});}
 });
 app.patch('/api/admin/rewards/claims/:id',async(req,res)=>{
  try{
   const user=getCurrentUser(req),id=Number(req.params.id),{status}=req.body;
   if(user.role!=='admin')return res.status(403).json({error:'Accès administrateur requis'});
   if(!Number.isSafeInteger(id)||!['approved','delivered','rejected'].includes(status))return res.status(400).json({error:'Décision invalide'});
   const allowed=status==='delivered'?'approved':'pending';
   const result=await pool.query('UPDATE sb_reward_claims SET status=$1,reviewed_by=$2,reviewed_at=NOW() WHERE id=$3 AND status=$4 RETURNING id',[status,user.id,id,allowed]);
   if(!result.rows.length)return res.status(409).json({error:'Cette récompense a déjà été traitée.'});
   res.json({success:true});
  }catch{res.status(503).json({error:'Décision non enregistrée.'});}
 });
}
