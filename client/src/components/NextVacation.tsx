import {ArrowUpRight,Palmtree} from 'lucide-react';
import {useNextVacation,useParisToday} from '@/hooks/useCalendarEvents';

const label=(day:string)=>new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Paris'}).format(new Date(day+'T12:00:00Z'));
export function NextVacation({onShow}:{onShow:(day:string)=>void}){
 const query=useNextVacation(),today=useParisToday(),vacation=query.data?.vacation;
 if(!query.isLoading&&!query.isError&&!query.data?.configured)return null;
 return <section className={`cp-vacation ${vacation&&!query.isError?'has-dates':''}`} aria-labelledby="cp-vacation-title">
  <header><Palmtree size={17} aria-hidden="true"/><h2 id="cp-vacation-title">{vacation?.ongoing&&!query.isError?'En vacances':'Prochaines vacances'}</h2></header>
  {query.isLoading?<p role="status">Recherche dans votre agenda…</p>:query.isError?<p role="status">Dates indisponibles pour le moment.</p>:vacation?<>
   <div className="cp-vacation-count">{vacation.ongoing?<><strong>{vacation.remainingDays}</strong><span>jour{vacation.remainingDays>1?'s':''} à savourer</span></>:vacation.daysUntil<=1?<strong className="cp-vacation-soon">{vacation.daysUntil===0?'Aujourd’hui':'Demain'}</strong>:<><span>Dans</span><strong>{vacation.daysUntil}</strong><span>jours</span></>}</div>
   <p className="cp-vacation-dates">{vacation.start===vacation.end?label(vacation.start):`${label(vacation.start)} — ${label(vacation.end)}`}<span>{vacation.durationDays} jour{vacation.durationDays>1?'s':''} de pause</span></p>
   <button onClick={()=>onShow(vacation.ongoing?today:vacation.start)}>Voir dans mon planning<ArrowUpRight size={14} aria-hidden="true"/></button>
  </>:<p>Aucune date de vacances renseignée pour les 12 prochains mois.</p>}
 </section>;
}
