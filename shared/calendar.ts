export type CalendarKind='live'|'content'|'messages'|'rest';
export type CalendarVacation={title:string;start:string;end:string;daysUntil:number;durationDays:number;remainingDays:number;ongoing:boolean};
export type CalendarEvent={id:string;day:string;start:number;end:number;title:string;kind:CalendarKind;description:string;platforms:('stripchat'|'bongacams'|'vtc'|'snapchat')[];allDay?:boolean};
export const dayKey=(value=new Date(),timeZone='Europe/Paris')=>new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).format(value);
export const addDays=(key:string,n:number)=>{const date=new Date(key+'T12:00:00Z');date.setUTCDate(date.getUTCDate()+n);return date.toISOString().slice(0,10);};
export const monday=(key:string)=>addDays(key,-((new Date(key+'T12:00:00Z').getUTCDay()+6)%7));
export function calendarKind(title:string):CalendarKind{
 const text=title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(/\b(repos|vacances|conges?|off|pause)\b/.test(text))return 'rest';
 if(/\b(live|stripchat|bongacams|bongagames)\b/.test(text))return 'live';
 if(/\b(message[s]?|snapchat|snap|repondre)\b/.test(text))return 'messages';
 return 'content';
}
