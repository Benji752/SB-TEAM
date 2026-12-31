import '@/seasonal-decorations.css';
import {useEffect,useRef,useState} from 'react';
import {Pause,Play,Sparkles,Snowflake,Brush} from 'lucide-react';
import {seasonalTheme,seasonalThemes,type ThemeId} from '@/lib/seasonalTheme';
import {startSeasonalScene,type SeasonalScene} from '@/lib/seasonalCanvas';
const storageKey='sb-seasonal-effects';
export default function SeasonalAtmosphere({previewTheme}:{previewTheme?:ThemeId}){
 const scene=useRef<SeasonalScene|null>(null);
 const [sweeping,setSweeping]=useState(false);
 const canvases=useRef<(HTMLCanvasElement|null)[]>([]);
 const [automatic,setAutomatic]=useState(()=>seasonalTheme());
 const theme=previewTheme?seasonalThemes[previewTheme]:automatic;
 const preferenceKey=previewTheme?'sb-seasonal-preview-effects':storageKey;
 const [enabled,setEnabled]=useState(()=>{try{return localStorage.getItem(preferenceKey)!=='off';}catch{return true;}});
 const [reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const motion=()=>setReduced(media.matches);
  const update=()=>{if(!document.hidden)setAutomatic(seasonalTheme());};
  const sync=(event:StorageEvent)=>{if(event.key===preferenceKey)setEnabled(event.newValue!=='off');};
  media.addEventListener('change',motion);document.addEventListener('visibilitychange',update);window.addEventListener('storage',sync);
  const timer=window.setInterval(update,60000);
  return ()=>{media.removeEventListener('change',motion);document.removeEventListener('visibilitychange',update);window.removeEventListener('storage',sync);window.clearInterval(timer);};
 },[preferenceKey]);
 useEffect(()=>{
  const root=document.documentElement;
  root.dataset.seasonalTheme=theme.id;
  root.dataset.seasonalMotif=theme.motif;
  root.style.setProperty('--seasonal-decoration',`url("/seasonal/${theme.id}.svg")`);
  return ()=>{delete root.dataset.seasonalTheme;delete root.dataset.seasonalMotif;root.style.removeProperty('--seasonal-decoration');};
 },[theme.id,theme.motif]);
 const active=enabled&&!reduced;
 useEffect(()=>{
  setSweeping(false);
  if(!active||canvases.current.filter(Boolean).length!==3)return;
  const current=startSeasonalScene(canvases.current as HTMLCanvasElement[],theme,setSweeping);scene.current=current;
  return ()=>{current.stop();scene.current=null;};
 },[active,theme]);
 const snow=theme.motif==='snow',canClean=['snow','petal','confetti'].includes(theme.motif);
 const toggle=()=>{const next=!enabled;setEnabled(next);try{localStorage.setItem(preferenceKey,next?'on':'off');}catch{}};
 return <>
  {active&&<div className="seasonal-scene" aria-hidden="true">{[0,1,2].map(depth=><canvas key={depth} ref={element=>{canvases.current[depth]=element;}} className={`seasonal-canvas seasonal-depth-${depth}`} data-season={theme.id}/>)}</div>}
  <div className="seasonal-tools">
  {canClean&&<button type="button" className="seasonal-control seasonal-sweep" disabled={!active||sweeping} onClick={()=>scene.current?.sweep()} title={!active?'Activez les animations pour lancer le nettoyage':undefined}>
   {snow?<Snowflake size={13} aria-hidden="true"/>:<Brush size={13} aria-hidden="true"/>}<span>{sweeping?'Passage en cours…':snow?'Passer le chasse-neige':'Lancer le nettoyage'}</span>
  </button>}
  <button type="button" className="seasonal-control" onClick={toggle} disabled={reduced} aria-pressed={active} aria-label={reduced?'Animations désactivées selon les préférences de votre appareil':`${active?'Mettre en pause':'Activer'} les animations saisonnières : ${theme.label}`} title={reduced?'Réduction des animations activée sur votre appareil':theme.label}>
   <Sparkles size={13} aria-hidden="true"/><span>{theme.label}</span>{active?<Pause size={11} aria-hidden="true"/>:<Play size={11} aria-hidden="true"/>}
  </button>
  </div>
 </>;
}
