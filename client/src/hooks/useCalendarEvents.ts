import {useEffect,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {apiFetch} from '@/lib/apiFetch';
import {dayKey,type CalendarEvent,type CalendarVacation} from '@shared/calendar';
export function useNextVacation(){
 return useQuery<{configured:boolean;vacation:CalendarVacation|null;checkedAt?:string}>({queryKey:['calendar-vacation'],queryFn:async({signal})=>{
  const response=await apiFetch('/api/calendar/vacation',{signal});
  if(!response.ok)throw new Error('Vacances indisponibles');return response.json();
 },staleTime:60000,refetchInterval:60000,refetchOnWindowFocus:true,retry:1});
}
export function useParisToday(){
 const [today,setToday]=useState(()=>dayKey());
 useEffect(()=>{const update=()=>setToday(dayKey());const timer=setInterval(update,60000);document.addEventListener('visibilitychange',update);return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',update);};},[]);
 return today;
}
export function useCalendarEvents(from:string,to:string){
 return useQuery<{configured:boolean;events:CalendarEvent[];checkedAt?:string}>({queryKey:['calendar-events',from,to],queryFn:async({signal})=>{
  const response=await apiFetch(`/api/calendar/events?from=${from}&to=${to}`,{signal});
  if(!response.ok)throw new Error('Planning indisponible');return response.json();
 },staleTime:60000,refetchInterval:60000,refetchOnWindowFocus:true,retry:1});
}
