import type {Express} from 'express';
import {eq,asc} from 'drizzle-orm';
import {db} from './db';
import {profiles} from '@shared/schema';
import {getCurrentUser} from './auth';
import {fetchGoogleCalendar,googleFeedUrls,readCalendar,validRange} from './calendarFeed';
import {nextCalendarVacation} from './calendarVacation';
export function registerCalendarRoutes(app:Express){
 app.get('/api/calendar/vacation',async(req,res)=>{
  try{
   const user=getCurrentUser(req);
   const rows=await db.select({src:profiles.googleCalendarSrc}).from(profiles).where(user.role==='model'?eq(profiles.id,user.id):eq(profiles.role,'model')).orderBy(asc(profiles.userId)).limit(20);
   const src=rows.find(row=>row.src)?.src;
   if(!src)return res.json({configured:false,vacation:null});
   const feeds=await Promise.all(googleFeedUrls(src).map(fetchGoogleCalendar));
   res.json({configured:true,vacation:await nextCalendarVacation(feeds),checkedAt:new Date().toISOString()});
  }catch{res.status(502).json({error:'Les prochaines vacances sont momentanément indisponibles.'});}
 });
 app.get('/api/calendar/events',async(req,res)=>{
  const {from,to}=req.query;
  if(!validRange(from,to))return res.status(400).json({error:'Période de calendrier invalide.'});
  try{
   const user=getCurrentUser(req);
   const rows=await db.select({src:profiles.googleCalendarSrc}).from(profiles).where(user.role==='model'?eq(profiles.id,user.id):eq(profiles.role,'model')).orderBy(asc(profiles.userId)).limit(20);
   const src=rows.find(row=>row.src)?.src;
   if(!src)return res.json({configured:false,events:[]});
   const urls=googleFeedUrls(src);
   const sets=await Promise.all(urls.map(async(url,index)=>readCalendar(await fetchGoogleCalendar(url),from,to as string,`${index}:`)));
   res.json({configured:true,events:sets.flat(),checkedAt:new Date().toISOString()});
  }catch{res.status(502).json({error:'Le planning Google est momentanément indisponible.'});}
 });
}
