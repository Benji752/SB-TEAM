import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/lib/supabaseClient';
export function calendarUrl(value:unknown,agenda=false){
 if(typeof value!=='string'||!value)return null;
 try{const url=new URL(value);if(url.protocol!=='https:'||url.hostname!=='calendar.google.com'||!url.pathname.startsWith('/calendar/embed'))return null;
 if(agenda)url.searchParams.set('mode','AGENDA');url.searchParams.set('ctz','Europe/Paris');return url.href;
 }catch{return null;}
}
export function useAgencyCalendar(){return useQuery({queryKey:['agency-calendar'],queryFn:async()=>{
 const {data,error}=await supabase.from('profiles').select('google_calendar_src').eq('role','model').limit(20);
 if(error)throw error;return calendarUrl(data?.find(p=>p.google_calendar_src)?.google_calendar_src);
},staleTime:60000});}
