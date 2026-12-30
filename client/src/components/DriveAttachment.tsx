import {useQuery} from '@tanstack/react-query';
import {supabase} from '@/lib/supabaseClient';
import {FileDown} from 'lucide-react';
function objectPath(value:string): string | null {
  if(value.startsWith('sb-drive://'))return value.slice('sb-drive://'.length);
  try {
    const url=new URL(value), base=new URL(import.meta.env.VITE_SUPABASE_URL);
    if(url.origin!==base.origin)return null;
    const match=url.pathname.match(/^\/storage\/v1\/object\/(?:public|sign)\/sb-drive\/(.+)$/);
    return match?decodeURIComponent(match[1]):null;
  }catch{return null;}
}
export function DriveAttachment({url,name,image,onPreview}:{url:string;name:string;image?:boolean;onPreview?:(url:string)=>void}){
 const result=useQuery({queryKey:['drive-attachment',url],queryFn:async()=>{
   const path=objectPath(url);
   if(path){const {data,error}=await supabase.storage.from('sb-drive').createSignedUrl(path,3600);if(error)throw error;return data.signedUrl;}
   const parsed=new URL(url);if(parsed.protocol!=='https:')throw new Error('Unsupported attachment');return parsed.href;
 },staleTime:45*60*1000,refetchInterval:45*60*1000,retry:1});
 if(result.isError)return <button className="text-sm underline" onClick={()=>result.refetch()}>Pièce jointe indisponible — réessayer</button>;
 if(!result.data)return <span role="status" className="text-sm">Chargement du fichier…</span>;
 if(image)return <button className="rounded-xl overflow-hidden max-w-[280px]" onClick={()=>onPreview?.(result.data!)} aria-label="Agrandir l’image partagée"><img src={result.data} alt="Image partagée" loading="lazy" className="w-full max-h-[300px] object-cover"/></button>;
 return <a href={result.data} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 border rounded-xl"><FileDown size={20}/><span className="break-all text-sm">{name}</span></a>;
}
