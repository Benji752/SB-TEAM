import {useEffect,useState} from 'react';
import {ArrowUpRight,ChevronLeft,ChevronRight,Video,Camera,MessageCircle,Leaf,SlidersHorizontal,ArrowRight} from 'lucide-react';
import {DashboardLayout} from '@/components/DashboardLayout';
import {NextVacation} from '@/components/NextVacation';
import {platforms,eventPlatforms,openPlatforms,type Platform} from '@/lib/calendarPlatforms';
import '@/calendar.css';
import {useCalendarEvents,useParisToday} from '@/hooks/useCalendarEvents';
import {useAgencyCalendar,calendarUrl} from '@/hooks/useAgencyCalendar';
import {monday,type CalendarEvent as Event} from '@shared/calendar';

type Kind='live'|'content'|'messages'|'rest';
const kinds={live:{name:'Live',icon:Video},content:{name:'Création',icon:Camera},messages:{name:'Messages',icon:MessageCircle},rest:{name:'Temps pour soi',icon:Leaf}};
const date=(key:string)=>new Date(key+'T12:00:00Z');
const add=(key:string,n:number)=>{const d=date(key);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
const fmt=(key:string,options:Intl.DateTimeFormatOptions)=>new Intl.DateTimeFormat('fr-FR',{...options,timeZone:'Europe/Paris'}).format(date(key));
const time=(n:number)=>`${Math.floor(n).toString().padStart(2,'0')}:${Math.round((n%1)*60).toString().padStart(2,'0')}`;
const duration=(ev:Event)=>{const min=Math.round((ev.end-ev.start)*60);return `${Math.floor(min/60)} h${min%60?` ${min%60}`:''}`;};
function PlatformLinks({event,compact=false}:{event:Event;compact?:boolean}){
 return <div className={`cp-platform-links ${compact?'cp-platform-links-compact':''}`}>{eventPlatforms(event).map(id=><a key={id} href={platforms[id].url} target="_blank" rel="noopener noreferrer" aria-label={`Ouvrir ${platforms[id].name} dans un nouvel onglet`}><span className={`cp-platform-mark cp-platform-${id}`}>{platforms[id].initials}</span><span>{compact?platforms[id].name:`Ouvrir ${platforms[id].name}`}</span><ArrowUpRight size={14}/></a>)}</div>;
}
function usePlatformOpening(){
 const [blocked,setBlocked]=useState<Platform[]>([]);
 return {blocked,open:(event:Event)=>setBlocked(openPlatforms(eventPlatforms(event)))};
}
function BlockedPlatforms({ids}:{ids:Platform[]}){
 if(!ids.length)return null;
 return <div className="cp-blocked" role="status"><span>Ouverture bloquée par le navigateur :</span>{ids.map(id=><a key={id} href={platforms[id].url} target="_blank" rel="noopener noreferrer">Ouvrir {platforms[id].name}<ArrowUpRight size={13}/></a>)}</div>;
}
function CalendarFallback({compact=false}:{compact?:boolean}){
 const source=useAgencyCalendar();
 return <div className="cp-fallback"><p role="status">{source.isLoading?'Chargement du planning…':'La vue personnalisée est indisponible pour le moment.'}</p>{source.data?<iframe title="Calendrier Google" src={calendarUrl(source.data,compact)!} className={compact?'agenda-embed':'calendar-full'}/>:<a href="/profile">Configurer le calendrier</a>}</div>;
}
export function AgendaWidget(){
 const {blocked,open}=usePlatformOpening();
 const TODAY=useParisToday(),query=useCalendarEvents(TODAY,add(TODAY,7));
 const upcoming=(query.data?.events||[]).filter(ev=>ev.day===TODAY);
 if(query.isLoading)return <section className="cp-widget" role="status">Chargement du programme…</section>;
 if(query.isError)return <section className="cp-widget"><h2>Mon programme.</h2><CalendarFallback compact/></section>;
 return <section className="cp-widget"><header><div><p className="eyebrow">UNE CHOSE À LA FOIS</p><h2>Mon programme.</h2></div><span className="cp-widget-date">{fmt(TODAY,{day:'numeric'})}<span>{fmt(TODAY,{month:'short'})}</span></span></header><div className="cp-widget-events">{!upcoming.length&&<p className="cp-free">{query.data?.configured?'Rien de prévu aujourd’hui.':'Ajoutez votre calendrier dans le profil.'}</p>}{upcoming.map(event=><div key={event.id} className={`cp-widget-event cp-${event.kind}`}><span className="cp-widget-time">{event.allDay?'Journée':time(event.start)}</span><div><button onClick={()=>open(event)}>{event.title}{eventPlatforms(event).length>0&&<ArrowUpRight size={13}/>}</button><span className="cp-widget-event-meta">{event.allDay?'Toute la journée':`${duration(event)} · ${kinds[event.kind].name}`}</span>{eventPlatforms(event).length>0&&<PlatformLinks event={event} compact/>}</div></div>)}</div><a className="cp-widget-footer" href="/calendar">Voir toute ma semaine<ArrowRight size={15}/></a><BlockedPlatforms ids={blocked}/></section>;
}
export default function CalendarPage(){
 const TODAY=useParisToday(),BASE=monday(TODAY);
 const [week,setWeek]=useState(BASE),[day,setDay]=useState(TODAY),[filter,setFilter]=useState('all'),[view,setView]=useState<'week'|'list'>(()=>matchMedia('(max-width:900px)').matches?'list':'week');
 const {blocked,open}=usePlatformOpening();
 useEffect(()=>{const media=matchMedia('(max-width:900px)');const update=()=>setView(media.matches?'list':'week');media.addEventListener('change',update);return ()=>media.removeEventListener('change',update);},[]);
 const query=useCalendarEvents(week,add(week,7)),events=query.data?.events||[];
 const days=Array.from({length:7},(_,i)=>add(week,i));
 const visible=events.filter(event=>days.includes(event.day)&&(filter==='all'||event.kind===filter));
 const dayEvents=visible.filter(event=>event.day===day);
 const scheduled=visible.filter(event=>!event.allDay),hours=scheduled.reduce((total,event)=>total+event.end-event.start,0);
 const gridStart=Math.min(8,...scheduled.map(event=>Math.floor(event.start)));
 const changeWeek=(n:number)=>{setWeek(add(week,n*7));setDay(add(day,n*7));};
 return <DashboardLayout><div className="cp-page">
  <header className="cp-page-header"><div><p className="eyebrow">LE PLANNING DU STUDIO</p><h1>De la place pour <span>chaque moment.</span></h1><p>Votre semaine, vos rendez-vous et les bons raccourcis.</p></div><div className="cp-google-note"><span className="cp-google-symbol">G</span><div>Google Agenda<small>{query.isFetching?'Actualisation…':query.isError?'Connexion indisponible':'Mise à jour automatique'}</small></div></div></header>
  <div className="cp-toolbar"><div className="cp-period"><div className="cp-week-arrows"><button aria-label="Semaine précédente" onClick={()=>changeWeek(-1)}><ChevronLeft size={17}/></button><button aria-label="Semaine suivante" onClick={()=>changeWeek(1)}><ChevronRight size={17}/></button></div><h2>{fmt(week,{day:'numeric',month:'short'})} — {fmt(add(week,6),{day:'numeric',month:'short',year:'numeric'})}</h2><button className="cp-today" onClick={()=>{setWeek(BASE);setDay(TODAY);}}>Aujourd’hui</button></div><div className="cp-view-controls"><label className="cp-filter"><SlidersHorizontal size={14}/><select aria-label="Filtrer les activités" value={filter} onChange={event=>setFilter(event.target.value)}><option value="all">Toutes les activités</option>{Object.entries(kinds).map(([id,k])=><option key={id} value={id}>{k.name}</option>)}</select></label><div className="cp-view-tabs" aria-label="Présentation du planning"><button aria-pressed={view==='week'} onClick={()=>setView('week')}>Semaine</button><button aria-pressed={view==='list'} onClick={()=>setView('list')}>Agenda</button></div></div></div>
  <BlockedPlatforms ids={blocked}/>
  {query.isLoading?<p role="status">Chargement du planning…</p>:query.isError?<CalendarFallback/>:!query.data?.configured?<p>Ajoutez votre calendrier dans le profil pour le retrouver ici.</p>:<div className="cp-layout"><div className="cp-calendar">
   {view==='week'?<div className="cp-grid-scroll"><div className="cp-grid"><div className="cp-grid-heading"><span className="cp-timezone">Paris</span>{days.map(d=><button key={d} onClick={()=>setDay(d)} className={`${d===day?'is-selected':''} ${d===TODAY?'is-today':''}`} aria-pressed={d===day}><span>{fmt(d,{weekday:'short'})}</span><strong>{fmt(d,{day:'numeric'})}</strong>{d===TODAY&&<i/>}</button>)}</div><div className="cp-all-day"><span>Journée</span>{days.map(d=><div key={d}>{visible.filter(e=>e.day===d&&e.allDay).map(event=><button className={`cp-all-day-event cp-${event.kind}`} key={event.id} onClick={()=>setDay(d)}>{event.kind==='rest'&&<Leaf size={11}/>}<span>{event.title}</span></button>)}</div>)}</div><div className="cp-time-grid" style={{height:(24-gridStart)*40}}><div className="cp-hours">{Array.from({length:24-gridStart},(_,i)=><span key={i} style={{top:i*40}}>{i+gridStart}:00</span>)}</div>{days.map(d=><div key={d} className={`cp-day-track ${d===day?'is-selected':''}`}><div className="cp-hour-lines"/>{visible.filter(e=>e.day===d&&!e.allDay).map(event=>{const Icon=kinds[event.kind].icon;return <button key={event.id} className={`cp-event cp-${event.kind} ${event.end-event.start<=1?'is-short':''}`} title={`${event.title} · ${time(event.start)} — ${time(event.end)}`} style={{top:(event.start-gridStart)*40,height:(event.end-event.start)*40-4}} onClick={()=>{setDay(d);open(event);}} aria-label={`${event.title}, ${fmt(d,{weekday:'long',day:'numeric'})}, ${time(event.start)} à ${time(event.end)}`}><span className="cp-event-time">{time(event.start)}<Icon size={12}/></span><strong>{event.title}</strong>{event.end-event.start>=2&&<small>{eventPlatforms(event).map(p=>platforms[p].name).join(' · ')}</small>}</button>;})}</div>)}</div></div></div>:<div className="cp-agenda-list">{days.map(d=>{const items=visible.filter(e=>e.day===d);return <section className={`cp-list-day ${day===d?'is-selected':''}`} key={d}><button className="cp-list-date" onClick={()=>setDay(d)}><strong>{fmt(d,{day:'numeric'})}</strong><span>{fmt(d,{weekday:'long'})}{d===TODAY&&<small>Aujourd’hui</small>}</span></button><div>{items.length?items.map(event=><article key={event.id} className={`cp-list-event cp-${event.kind}`}><span className="cp-list-time">{event.allDay?'Journée':time(event.start)}</span><div><button onClick={()=>{setDay(d);open(event);}}>{event.title}{eventPlatforms(event).length>0&&<ArrowUpRight size={14}/>}</button><small>{event.allDay?'Du temps pour soi':`${time(event.end)} · ${duration(event)}`}</small><PlatformLinks event={event} compact/></div></article>):<p className="cp-free">Rien de prévu. De la place pour vous.</p>}</div></section>;})}</div>}
   <footer className="cp-calendar-footer"><span>{new Set(scheduled.map(event=>event.id.slice(0,-11))).size} créneaux · {hours.toLocaleString('fr-FR')} h planifiées</span></footer>
  </div>
  <aside className="cp-day-panel"><section className="cp-day-focus"><p className="cp-kicker">LE FIL DE MA JOURNÉE</p><div className="cp-focus-date"><strong>{fmt(day,{day:'numeric'})}</strong><div><span>{fmt(day,{weekday:'long'})}</span><small>{fmt(day,{month:'long',year:'numeric'})}</small></div></div><p>{dayEvents.some(e=>e.allDay)?'Du temps pour soi.':dayEvents.length?`${dayEvents.length} rendez-vous, chacun à son rythme.`:'Une journée encore ouverte.'}</p><div className="cp-day-chips">{days.map(d=><button key={d} className={d===day?'is-selected':''} onClick={()=>setDay(d)} aria-label={fmt(d,{weekday:'long',day:'numeric',month:'long'})} aria-pressed={d===day}>{fmt(d,{weekday:'narrow'})}</button>)}</div></section>
   <NextVacation onShow={target=>{setWeek(monday(target));setDay(target);setFilter('all');}}/>
   <div className="cp-day-schedule">{dayEvents.length?dayEvents.map(event=>{const Icon=kinds[event.kind].icon;return <article className={`cp-day-event cp-${event.kind}`} key={event.id}><div className="cp-day-event-top"><Icon size={15}/><span>{event.allDay?'Toute la journée':`${time(event.start)} — ${time(event.end)}`}</span></div><button className="cp-day-event-title" onClick={()=>open(event)}>{event.title}{eventPlatforms(event).length>0&&<ArrowUpRight size={15}/>}</button><PlatformLinks event={event}/></article>;}):<div className="cp-day-empty"><Leaf size={25}/><p>Aucun créneau sur cette journée.</p></div>}</div>

  </aside></div>}
 </div></DashboardLayout>;
}
