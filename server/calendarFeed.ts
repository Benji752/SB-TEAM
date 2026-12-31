import ical from 'node-ical';
import {addDays,dayKey,calendarKind,type CalendarEvent} from '../shared/calendar';
const text=(value:unknown):string=>typeof value==='string'?value:value&&typeof value==='object'&&'val' in value?String(value.val):'';
const hour=(value:Date)=>{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(value);return Number(p.find(x=>x.type==='hour')?.value)+Number(p.find(x=>x.type==='minute')?.value)/60;};
export function googleFeedUrls(value:unknown):string[]{
 if(typeof value!=='string')throw new Error('Unconfigured calendar');
 const url=new URL(value);
 if(url.protocol!=='https:'||url.hostname!=='calendar.google.com'||url.pathname!=='/calendar/embed')throw new Error('Invalid calendar');
 const ids=Array.from(new Set(url.searchParams.getAll('src')));
 if(!ids.length||ids.length>3||ids.some(id=>id.length>254||!id.includes('@')))throw new Error('Invalid calendar IDs');
 return ids.map(id=>`https://calendar.google.com/calendar/ical/${encodeURIComponent(id)}/public/basic.ics`);
}
export function validRange(from:unknown,to:unknown):from is string{
 if(typeof from!=='string'||typeof to!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(from)||!/^\d{4}-\d{2}-\d{2}$/.test(to))return false;
 const a=Date.parse(from),b=Date.parse(to);
 return Number.isFinite(a)&&Number.isFinite(b)&&new Date(a).toISOString().slice(0,10)===from&&new Date(b).toISOString().slice(0,10)===to&&b>a&&b-a<=35*86400000;
}
export async function readCalendar(ics:string,from:string,to:string,prefix=''):Promise<CalendarEvent[]>{
 if(!validRange(from,to)||!ics.includes('BEGIN:VCALENDAR'))throw new Error('Invalid calendar data');
 const parsed=await ical.async.parseICS(ics),result:CalendarEvent[]=[];
 for(const source of Object.values(parsed)){
  if(source?.type!=='VEVENT'||!source.start||text(source.status)==='CANCELLED')continue;
  const instances=ical.expandRecurringEvent(source,{from:new Date(addDays(from,-1)+'T00:00:00Z'),to:new Date(addDays(to,1)+'T00:00:00Z'),expandOngoing:true,maxIterations:10000});
  for(const instance of instances){
   if(text(instance.event.status)==='CANCELLED')continue;
   const title=text(instance.summary)||'Rendez-vous';
   const first=dayKey(instance.start,instance.isFullDay?(instance.start.tz||Intl.DateTimeFormat().resolvedOptions().timeZone):'Europe/Paris');
   const last=dayKey(instance.end,instance.isFullDay?(instance.end.tz||instance.start.tz||Intl.DateTimeFormat().resolvedOptions().timeZone):'Europe/Paris');
   for(let day=first<from?from:first;day<to&&day<=last;day=addDays(day,1)){
    const start=instance.isFullDay?0:day===first?hour(instance.start):0;
    const end=instance.isFullDay?(day<last?24:0):day===last?hour(instance.end):24;
    if(end<=start)continue;
    result.push({id:`${prefix}${source.uid}:${instance.start.toISOString()}:${day}`,day,start,end,title,description:text(instance.event.description).slice(0,4000),kind:calendarKind(title),platforms:[],allDay:instance.isFullDay});
    if(result.length>2000)throw new Error('Calendar too large');
   }
  }
 }
 return result.sort((a,b)=>a.day.localeCompare(b.day)||a.start-b.start||a.title.localeCompare(b.title));
}
const cache=new Map<string,{text:string;at:number}>();
export async function fetchGoogleCalendar(url:string){
 const cached=cache.get(url);if(cached&&Date.now()-cached.at<60000)return cached.text;
 const response=await fetch(url,{signal:AbortSignal.timeout(12000),redirect:'error'});
 if(!response.ok||!response.body)throw new Error('Google calendar unavailable');
 const reader=response.body.getReader(),chunks:Uint8Array[]=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2_000_000){await reader.cancel();throw new Error('Calendar too large');}chunks.push(value);}
 const body=Buffer.concat(chunks).toString('utf8');
 if(!body.includes('BEGIN:VCALENDAR'))throw new Error('Invalid calendar');
 if(cache.size>=20)cache.delete(cache.keys().next().value!);
 cache.set(url,{text:body,at:Date.now()});return body;
}
