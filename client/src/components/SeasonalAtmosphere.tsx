import {useEffect,useState,type CSSProperties} from 'react';
import {Snowflake,Sparkles,Heart,Egg,Flower2,Music2,Star,Leaf,Pause,Play} from 'lucide-react';
import {seasonalTheme} from '@/lib/seasonalTheme';
const storageKey='sb-seasonal-effects';
function Pumpkin({size=24}:{size?:number|string;strokeWidth?:number}){
 return <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 9c-1-4 0-6 3-7" stroke="#a9b980" strokeWidth="2.5" strokeLinecap="round"/><ellipse cx="11" cy="19" rx="8" ry="10" fill="#df702d"/><ellipse cx="21" cy="19" rx="8" ry="10" fill="#ef8d36"/><ellipse cx="16" cy="19" rx="7" ry="11" fill="#ffa548"/><path d="m9 17 4-4 1 5zm14 0-4-4-1 5zm-12 5h10l-2 3h-6z" fill="#492539"/></svg>;
}
const icons={snow:Snowflake,sparkle:Sparkles,heart:Heart,egg:Egg,flower:Flower2,music:Music2,star:Star,leaf:Leaf,moon:Pumpkin};
export default function SeasonalAtmosphere(){
 const [theme,setTheme]=useState(()=>seasonalTheme());
 const [enabled,setEnabled]=useState(()=>{try{return localStorage.getItem(storageKey)!=='off';}catch{return true;}});
 const [reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [visible,setVisible]=useState(()=>!document.hidden);
 useEffect(()=>{
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const motion=()=>setReduced(media.matches);
  const update=()=>{setVisible(!document.hidden);setTheme(seasonalTheme());};
  const sync=(event:StorageEvent)=>{if(event.key===storageKey)setEnabled(event.newValue!=='off');};
  media.addEventListener('change',motion);document.addEventListener('visibilitychange',update);window.addEventListener('storage',sync);
  const timer=window.setInterval(()=>{if(!document.hidden)setTheme(seasonalTheme());},60000);
  return ()=>{media.removeEventListener('change',motion);document.removeEventListener('visibilitychange',update);window.removeEventListener('storage',sync);window.clearInterval(timer);};
 },[]);
 const active=enabled&&!reduced;
 useEffect(()=>{
  const root=document.documentElement;
  if(active){root.dataset.sbSeason=theme.id;root.dataset.sbSeasonPaused=visible?'false':'true';}
  else{delete root.dataset.sbSeason;delete root.dataset.sbSeasonPaused;}
  return ()=>{delete root.dataset.sbSeason;delete root.dataset.sbSeasonPaused;};
 },[active,theme.id,visible]);
 const Icon=icons[theme.motif];
 const toggle=()=>{const next=!enabled;setEnabled(next);try{localStorage.setItem(storageKey,next?'on':'off');}catch{}};
 return <>
  {active&&<div className={`seasonal-atmosphere seasonal-${theme.id}${visible?'':' is-paused'}`} aria-hidden="true">{Array.from({length:42},(_,i)=><span key={`${theme.id}-${i}`} className="seasonal-particle" style={{left:`${(i*37+3)%98}%`,color:theme.colors[i%theme.colors.length],width:(theme.motif==='snow'?10:20)+i%5*4,height:(theme.motif==='snow'?10:20)+i%5*4,animationDuration:`${12+i%7*2}s`,animationDelay:`${-i*2.7}s`,'--season-drift':`${i%2===0?65:-65}px`} as CSSProperties}><Icon size="100%" strokeWidth={1.6}/></span>)}</div>}
  <button type="button" className="seasonal-control" onClick={toggle} disabled={reduced} aria-pressed={active} aria-label={reduced?'Animations désactivées selon les préférences de votre appareil':`${active?'Mettre en pause':'Activer'} les animations saisonnières : ${theme.label}`} title={reduced?'Réduction des animations activée sur votre appareil':theme.label}>
   <Icon size={14} aria-hidden="true"/><span>{theme.label}</span>{active?<Pause size={12} aria-hidden="true"/>:<Play size={12} aria-hidden="true"/>}
  </button>
 </>;
}
