import {BrandMark} from '@/components/BrandMark';
import {Link} from 'wouter';
import PlatformInbox from '@/components/PlatformInbox';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {ArrowRight,ArrowUpRight,Check,MessageSquare,FolderOpen,Plus,Gift,ArrowDown} from 'lucide-react';
import {DashboardLayout} from '@/components/DashboardLayout';
import {supabase} from '@/lib/supabaseClient';
import {useAuth} from '@/hooks/use-auth';
import {useGlobalUnread} from '@/hooks/useGlobalUnread';
import {AgendaWidget} from '@/pages/CalendarPage';
import {useToast} from '@/hooks/use-toast';
import {PRIZES} from '@shared/rewards';
const statusLabel:Record<string,string>={pending:'En attente',paid:'Payée',cancelled:'Annulée'};
function LoadState({query,empty}:{query:any;empty:string}){
 if(query.isLoading)return <p role="status" className="empty-copy">Chargement…</p>;
 if(query.isError)return <p role="alert" className="empty-copy">Informations indisponibles. <button className="text-gold underline" onClick={()=>query.refetch()}>Réessayer</button></p>;
 if(!query.data?.length)return <p className="empty-copy">{empty}</p>;return null;
}
export default function Dashboard(){
 const {user}=useAuth(),cache=useQueryClient(),{toast}=useToast(),unread=useGlobalUnread();
 const rewards=useQuery<any>({queryKey:['/api/rewards'],staleTime:15000});
 const tasks=useQuery({queryKey:['dashboard-tasks'],queryFn:async()=>{const {data,error}=await supabase.from('tasks').select('*').eq('is_done',false).order('created_at',{ascending:false}).limit(100);if(error)throw error;return (data||[]).sort((a,b)=>{const rank:Record<string,number>={urgent:0,high:1,normal:2,low:3};return (rank[a.priority]??2)-(rank[b.priority]??2);});}});
 const orders=useQuery({queryKey:['dashboard-orders'],queryFn:async()=>{const {data,error}=await supabase.from('orders').select('*').order('created_at',{ascending:false}).limit(4);if(error)throw error;return data||[];}});
 const complete=useMutation({mutationFn:async(id:string)=>{const {error}=await supabase.from('tasks').update({is_done:true}).eq('id',id);if(error)throw error;},onSuccess:()=>{cache.invalidateQueries({queryKey:['dashboard-tasks']});cache.invalidateQueries({queryKey:['tasks']});toast({title:'Tâche terminée'});},onError:()=>toast({title:'La tâche n’a pas été modifiée',variant:'destructive'})});
 const report=rewards.data?.reports.find((r:any)=>r.week===rewards.data.currentWeek),tokens=report?.tokens??null;
 const next=PRIZES.find(p=>p.threshold>(tokens??0)),today=new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
 return <DashboardLayout><div className="personal-home">
  <header className="home-welcome"><div><p className="eyebrow">{today}</p><h1>Bonjour, {user?.username||'vous'}<span>.</span></h1><p>Un peu de clarté pour votre journée.</p></div><Link href="/profile" className="studio-chip"><BrandMark/>MON STUDIO</Link></header>
  <div className="home-feature-grid"><section className="home-goal"><div className="flex items-center justify-between"><span className="eyebrow">MON OBJECTIF DE LA SEMAINE</span><span className="goal-source">Stripchat</span></div><div className="home-goal-content"><div><h2>{tokens===null?'Chaque semaine,':tokens.toLocaleString('fr-FR')}<br/><span>{tokens===null?'une nouvelle possibilité.':'jetons gagnés.'}</span></h2><p>{rewards.isError?'Votre bilan est momentanément indisponible.':tokens===null?'Votre premier bilan donnera le départ.':`Votre progression vers ${next?.label.toLocaleLowerCase()||'tous les lots'}.`}</p></div><div className="goal-orbit" aria-hidden="true"><Gift size={44}/><span>À VOTRE<br/>RYTHME</span></div></div><div className="home-goal-bottom"><span>{next?`Prochain palier : ${next.threshold.toLocaleString('fr-FR')} jetons`:'Tous les lots sont débloqués'}</span><Link href="/rewards">Mes objectifs<ArrowUpRight size={18}/></Link></div></section>
   <div className="home-side-notes"><aside className="next-reward-note"><div className="note-top"><span>À GARDER EN VUE</span><ArrowDown size={20}/></div><Gift className="note-gift" size={34}/><h2>{next?.label||'Vos récompenses vous attendent.'}</h2><p>La prochaine petite victoire à débloquer.</p><Link href="/rewards">Voir mes récompenses<ArrowRight size={17}/></Link></aside><PlatformInbox/></div></div>
  <nav className="daily-shortcuts" aria-label="Mes accès rapides"><Link href="/tasks"><span className="shortcut-icon"><Check/></span><div><strong>Mes tâches</strong><small>{tasks.isError?'À consulter':tasks.isLoading?'Chargement…':`${tasks.data?.length||0} à terminer`}</small></div><ArrowUpRight size={17}/></Link><Link href="/messages"><span className="shortcut-icon"><MessageSquare/></span><div><strong>Mes échanges</strong><small>{unread?`${unread} message${unread>1?'s':''} non lu${unread>1?'s':''}`:user?.role==='admin'?'Retrouver Laura':'Retrouver Benjamin'}</small></div><ArrowUpRight size={17}/></Link><Link href="/drive"><span className="shortcut-icon"><FolderOpen/></span><div><strong>Mes fichiers</strong><small>Tout à portée de main</small></div><ArrowUpRight size={17}/></Link></nav>
  <div className="home-work-grid"><section className="tasks-editorial"><div className="section-heading"><div><p className="eyebrow">UN PAS APRÈS L’AUTRE</p><h2>Mes priorités.</h2></div><Link href="/tasks" className="subtle-link">Tout voir<ArrowUpRight size={16}/></Link></div><LoadState query={tasks} empty="Aucune tâche ouverte. Votre liste est à jour."/><ul className="priority-list">{tasks.data?.slice(0,5).map((task,i)=><li key={task.id}><span className="task-index">{String(i+1).padStart(2,'0')}</span><button className="task-check" aria-label={`Terminer : ${task.title}`} disabled={complete.isPending} onClick={()=>complete.mutate(task.id)}><Check size={14}/></button><Link href="/tasks" className="flex-1 text-sm font-medium">{task.title}</Link>{['urgent','high'].includes(task.priority)&&<span className="priority-tag">{task.priority==='urgent'?'Urgent':'Prioritaire'}</span>}</li>)}</ul><Link href="/tasks" className="add-task"><Plus size={16}/>Ajouter une tâche</Link></section>
  <AgendaWidget/></div>
  <section className="orders-editorial"><div className="section-heading"><div><p className="eyebrow">LE SUIVI, SIMPLEMENT</p><h2>Mes dernières commandes.</h2></div><Link href="/orders" className="subtle-link">Tout voir<ArrowUpRight size={16}/></Link></div><LoadState query={orders} empty="Aucune commande à afficher."/><div className="order-summary">{orders.data?.map(order=><Link href="/orders" key={order.id}><div><strong>{order.client_name}</strong><small>{order.service_type} · {new Date(order.created_at).toLocaleDateString('fr-FR')}</small></div><span className="order-amount">{Number(order.amount||0).toLocaleString('fr-FR')} €</span><span className="status-chip">{statusLabel[order.status]||order.status}</span><ArrowUpRight size={16}/></Link>)}</div></section>
 </div></DashboardLayout>;
}
