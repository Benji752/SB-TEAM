import type { Express } from 'express';
import { pool } from './db';
import { getCurrentUser } from './auth';
import { creditedSeconds, presenceAward } from '../shared/presence';
export function registerPresenceRoutes(app: Express) {
  app.post('/api/gamification/heartbeat', async (req, res) => {
    const user = getCurrentUser(req);
    let client;
    try {
      client = await pool.connect();
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`presence:${user.numericId}`]);
      const clock = await client.query("SELECT NOW() AS now, (NOW() AT TIME ZONE 'Europe/Paris')::date::text AS day");
      const now = new Date(clock.rows[0].now), day = clock.rows[0].day;
      const previous = await client.query('SELECT * FROM sb_presence_state WHERE user_id=$1 FOR UPDATE', [user.numericId]);
      const old = previous.rows[0];
      const elapsed = creditedSeconds(old ? new Date(old.last_seen_at) : null, now);
      const multiplier = user.role === 'model' ? 1 : 2;
      const award = presenceAward(Number(old?.remainder_seconds || 0), elapsed, multiplier);
      // A retry or another tab cannot award a second daily bonus.
      const dailyBonus = old?.bonus_day === day ? 0 : 50;
      const dailySeconds = (old?.active_day === day ? Number(old.daily_seconds) : 0) + elapsed;
      await client.query(`INSERT INTO gamification_profiles (user_id,username,xp_total,level,current_streak,role_multiplier,last_active_at,updated_at)
        VALUES ($1,$2,0,1,0,$3,$4,$4) ON CONFLICT (user_id) DO UPDATE SET username=$2,role_multiplier=$3,last_active_at=$4,updated_at=$4`, [user.numericId,user.username,multiplier,now]);
      for (const [amount, type, description] of [[dailyBonus,'daily_login','Première connexion du jour'],[award.xp,'presence','Présence active : 10 minutes cumulées']] as const) {
        if (!amount) continue;
        await client.query('UPDATE gamification_profiles SET xp_total=xp_total+$1, level=FLOOR((xp_total+$1)/100.0)+1 WHERE user_id=$2', [amount,user.numericId]);
        await client.query('INSERT INTO xp_activity_log (user_id,action_type,xp_gained,description) VALUES ($1,$2,$3,$4)', [user.numericId,type,amount,description]);
      }
      await client.query(`INSERT INTO sb_presence_state(user_id,last_seen_at,remainder_seconds,bonus_day,active_day,daily_seconds)
        VALUES($1,$2,$3,$4,$4,$5) ON CONFLICT(user_id) DO UPDATE SET last_seen_at=$2,remainder_seconds=$3,bonus_day=$4,active_day=$4,daily_seconds=$5`, [user.numericId,now,award.remainder,day,dailySeconds]);
      await client.query('UPDATE profiles SET is_online=true WHERE id=$1', [user.id]);
      await client.query('COMMIT');
      res.json({xpGained:award.xp+dailyBonus,activeMinutes:Math.floor(dailySeconds/60)});
    } catch { if(client) await client.query('ROLLBACK').catch(()=>{}); res.status(503).json({error:'Présence non enregistrée'}); }
    finally {client?.release();}
  });
  app.get('/api/gamification/today-time/:userId', async (req,res) => {
    try {
      const result = await pool.query("SELECT daily_seconds FROM sb_presence_state WHERE user_id=$1 AND active_day=(NOW() AT TIME ZONE 'Europe/Paris')::date::text", [Number(req.params.userId)]);
      const minutes = Math.floor(Number(result.rows[0]?.daily_seconds || 0)/60);
      res.json({userId:Number(req.params.userId),todayMinutes:minutes,formatted:`${Math.floor(minutes/60)}h ${minutes%60}m`});
    } catch {res.status(503).json({error:'Temps de présence indisponible'});}
  });
}
