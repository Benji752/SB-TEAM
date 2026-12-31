import ical from 'node-ical';
import {addDays,dayKey,type CalendarVacation} from '../shared/calendar';

const text=(value:unknown):string=>typeof value==='string'?value:value&&typeof value==='object'&&'val' in value?String(value.val):'';
const isVacation=(value:unknown)=>/\b(vacances?|conges?|holidays?|vacation|pto)\b/i.test(text(value).normalize('NFD').replace(/[\u0300-\u036f]/g,''));
const daysBetween=(a:string,b:string)=>Math.round((Date.parse(b)-Date.parse(a))/86400000);

/** Search only explicitly named leave, across one year, independently of the visible week. */
export async function nextCalendarVacation(feeds:string[],now=new Date()):Promise<CalendarVacation|null>{
 const today=dayKey(now),horizon=addDays(today,366);
 const periods:{title:string;start:string;end:string;ongoing:boolean}[]=[];
 for(const ics of feeds){
  if(!ics.includes('BEGIN:VCALENDAR'))throw new Error('Invalid calendar data');
  const parsed=await ical.async.parseICS(ics);
  for(const source of Object.values(parsed)){
   if(source?.type!=='VEVENT'||!source.start||text(source.status)==='CANCELLED')continue;
   if(!isVacation(source.summary)&&!Object.values(source.recurrences||{}).some(e=>isVacation(e.summary)))continue;
   const instances=ical.expandRecurringEvent(source,{from:new Date(addDays(today,-1)+'T00:00:00Z'),to:new Date(horizon+'T00:00:00Z'),expandOngoing:true,maxIterations:10000});
   for(const instance of instances){
    if(text(instance.event.status)==='CANCELLED'||!isVacation(instance.summary))continue;
    const zone=instance.isFullDay?(instance.start.tz||Intl.DateTimeFormat().resolvedOptions().timeZone):'Europe/Paris';
    const start=dayKey(instance.start,zone);
    // ICS end dates are exclusive; subtract a millisecond to find the last covered day.
    const end=dayKey(new Date(instance.end.getTime()-1),instance.isFullDay?(instance.end.tz||zone):zone);
    if(end<today||start>=horizon||(!instance.isFullDay&&instance.end<=now))continue;
    periods.push({title:text(instance.summary),start,end,ongoing:instance.isFullDay?start<=today:instance.start<=now});
    if(periods.length>2000)throw new Error('Calendar too large');
   }
  }
 }
 periods.sort((a,b)=>a.start.localeCompare(b.start)||a.end.localeCompare(b.end));
 const first=periods[0];if(!first)return null;
 // One holiday entered as several adjacent days remains a single countdown.
 for(const next of periods.slice(1)){
  if(next.start>addDays(first.end,1))break;
  if(next.end>first.end)first.end=next.end;
  first.ongoing ||= next.ongoing;
 }
 return {...first,daysUntil:Math.max(0,daysBetween(today,first.start)),durationDays:daysBetween(first.start,first.end)+1,remainingDays:daysBetween(today,first.end)+1};
}
