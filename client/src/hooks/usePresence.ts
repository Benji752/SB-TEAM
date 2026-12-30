import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/lib/supabaseClient';
// Presence is informational and never grants rewards.
export function usePresence(){
 const {data=[]}=useQuery({queryKey:['profile-presence'],queryFn:async()=>{
  const {data,error}=await supabase.from('profiles').select('id,user_id,is_online');
  if(error)throw error;return data||[];
 },refetchInterval:30000,staleTime:15000});
 return {isUserOnline:(id:string|number)=>data.some(p=>(String(p.id)===String(id)||String(p.user_id)===String(id))&&p.is_online===true)};
}
