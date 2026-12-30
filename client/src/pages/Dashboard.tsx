import { useState } from "react";
import { Link } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Check, CalendarDays, MessageSquare, ShoppingBag, FolderOpen, Plus, Sparkles, CheckCircle2 } from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/hooks/use-auth";
import { useGlobalUnread } from "@/hooks/useGlobalUnread";
import { useGamificationData } from "@/hooks/useGamificationData";
import { LeadValidation } from "@/components/LeadValidation";
import { useToast } from "@/hooks/use-toast";
const statusLabel: Record<string,string> = { pending:'À traiter', in_progress:'En cours', completed:'Terminée', delivered:'Livrée', paid:'Payée', cancelled:'Annulée' };
function LoadState({query,empty}: {query:any;empty:string}) {
  if(query.isLoading) return <p role="status" className="empty-copy">Chargement…</p>;
  if(query.isError) return <div role="alert" className="empty-copy">Impossible de charger ces informations. <button className="text-gold underline" onClick={()=>query.refetch()}>Réessayer</button></div>;
  if(!query.data?.length) return <p className="empty-copy">{empty}</p>;
  return null;
}
export default function Dashboard() {
  const { user } = useAuth(), cache = useQueryClient(), {toast} = useToast();
  const [scope,setScope] = useState('mine');
  const unread = useGlobalUnread(), team = useGamificationData();
  const tasks = useQuery({queryKey:['dashboard-tasks',user?.id],enabled:!!user,queryFn:async()=>{
    const {data,error}=await supabase.from('tasks').select('*').eq('is_done',false).order('created_at',{ascending:false}).limit(100);
    if(error) throw error; return data || [];
  }});
  const events = useQuery({queryKey:['dashboard-events'],queryFn:async()=>{
    const start=new Date(); start.setHours(0,0,0,0);
    const {data,error}=await supabase.from('events').select('*').gte('date',start.toISOString()).order('date',{ascending:true}).limit(5);
    if(error) throw error; return data||[];
  }});
  const orders = useQuery({queryKey:['dashboard-orders'],queryFn:async()=>{
    const {data,error}=await supabase.from('orders').select('*').order('created_at',{ascending:false}).limit(5);
    if(error) throw error; return data||[];
  }});
  const tickets = useQuery({queryKey:['dashboard-tickets-count'],enabled:user?.role==='admin',queryFn:async()=>{
    const {count,error}=await supabase.from('tickets').select('*',{count:'exact',head:true}).eq('status','pending');
    if(error) throw error; return count||0;
  }});
  const complete = useMutation({mutationFn:async(id:number)=>{const {error}=await supabase.from('tasks').update({is_done:true}).eq('id',id);if(error)throw error;},onSuccess:()=>{
    cache.invalidateQueries({queryKey:['dashboard-tasks']});cache.invalidateQueries({queryKey:['tasks']});toast({title:'Tâche terminée'});
  },onError:()=>toast({title:'La tâche n’a pas été modifiée',description:'Réessayez dans quelques instants.',variant:'destructive'})});
  const visibleTasks = (tasks.data||[]).filter(t=>scope==='all'||!t.assigned_to||[user?.id,user?.username,String(user?.numericId)].includes(String(t.assigned_to)))
    .sort((a,b)=>{const priority:Record<string,number>={urgent:0,high:1,normal:2,low:3};return (priority[a.priority]??2)-(priority[b.priority]??2);});
  const today = new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
  return <DashboardLayout><div className="home-page">
    <div className="home-intro"><div><p className="eyebrow">{today}</p><h1>Bonjour{user?.username?`, ${user.username}`:''}.</h1><p>Votre journée commence ici.</p></div><Link href="/calendar" className="secondary-link"><CalendarDays size={16}/>Mon calendrier<ArrowRight size={15}/></Link></div>
    <div className="home-overview">
      <Link href="/tasks"><span>À faire</span><strong>{tasks.isLoading?'…':tasks.isError?'—':visibleTasks.length}</strong><small>tâches à retrouver <ArrowRight size={13}/></small></Link>
      <Link href="/messages"><span>Messages</span><strong>{unread}</strong><small>non lus <ArrowRight size={13}/></small></Link>
      <Link href="/calendar"><span>À venir</span><strong>{events.isLoading?'…':events.isError?'—':events.data?.length||0}</strong><small>prochains rendez-vous <ArrowRight size={13}/></small></Link>
      <Link href={user?.role==='admin'?'/complaints':'/leaderboard'}><span>{user?.role==='admin'?'Réclamations':'Ma progression'}</span><strong>{user?.role==='admin'?(tickets.isError?'—':tickets.data??'…'):(team.leaderboard.find(m=>m.isCurrentUser)?.xp_total??'—')}</strong><small>{user?.role==='admin'?'à traiter':'points enregistrés'} <ArrowRight size={13}/></small></Link>
    </div>
    <div className="home-grid"><section className="surface priority-panel"><div className="section-heading"><div><p className="eyebrow">L’essentiel</p><h2>Une priorité après l’autre.</h2></div><Link href="/tasks" className="subtle-link">Tout voir<ArrowRight size={14}/></Link></div><div className="task-scope" role="group" aria-label="Filtrer les tâches"><button aria-pressed={scope==='mine'} onClick={()=>setScope('mine')}>Pour moi et à répartir</button><button aria-pressed={scope==='all'} onClick={()=>setScope('all')}>Toute l’équipe</button></div>
      <LoadState query={tasks} empty="Aucune tâche ouverte. Vous êtes à jour."/>
      {!tasks.isLoading&&!tasks.isError&&!visibleTasks.length&&!!tasks.data?.length&&<p className="empty-copy">Aucune tâche pour vous. Consultez celles de l’équipe si besoin.</p>}
      <ul className="priority-list">{visibleTasks.slice(0,6).map(t=><li key={t.id}><button className="task-check" aria-label={`Terminer : ${t.title}`} disabled={complete.isPending} onClick={()=>complete.mutate(t.id)}><Check size={14}/></button><div className="min-w-0 flex-1"><Link href="/tasks" className="block text-sm font-medium">{t.title}</Link><p className="text-xs text-muted-foreground mt-1">{t.assigned_to===user?.id||t.assigned_to===user?.username?'Pour vous':t.assigned_to?'Assignée à l’équipe':'À répartir'}{t.due_date?` · Échéance ${new Date(t.due_date).toLocaleDateString('fr-FR')}`:''}</p></div>{['urgent','high'].includes(t.priority)&&<span className="priority-tag">{t.priority==='urgent'?'Urgent':'Prioritaire'}</span>}</li>)}</ul><Link href="/tasks" className="add-task"><Plus size={16}/>Ajouter une tâche</Link></section>
      <aside className="surface agenda-panel"><div className="section-heading"><div><p className="eyebrow">Votre agenda</p><h2>Les prochains moments.</h2></div><CalendarDays size={20} className="text-gold"/></div><LoadState query={events} empty="Rien de prévu pour le moment."/><ul className="agenda-list">{events.data?.map(e=>{const d=new Date(e.date);return <li key={e.id}><div className="date-tile"><strong>{d.getDate()}</strong><small>{d.toLocaleDateString('fr-FR',{month:'short'})}</small></div><div><Link href="/calendar" className="text-sm font-medium">{e.title}</Link><p className="text-xs text-muted-foreground mt-1">{e.time||'Horaire à préciser'}</p>{e.description&&<p className="text-xs text-muted-foreground mt-1 line-clamp-2">{e.description}</p>}</div></li>;})}</ul><Link href="/calendar" className="subtle-link mt-5">Ouvrir mon calendrier<ArrowRight size={14}/></Link></aside>
    </div>
    <section className="quick-tools" aria-label="Mes outils">{[{label:'Écrire à l’équipe',hint:'Garder le contact',icon:MessageSquare,href:'/messages'},{label:'Mes fichiers',hint:'Tout au même endroit',icon:FolderOpen,href:'/drive'},{label:'Nouvelle commande',hint:'Passer à l’action',icon:ShoppingBag,href:'/orders'},{label:'IA Studio',hint:'Un coup de main',icon:Sparkles,href:'/ai-studio'}].map(i=><Link key={i.href} href={i.href}><i.icon size={19}/><span><strong>{i.label}</strong><small>{i.hint}</small></span><ArrowRight size={14}/></Link>)}</section>
    <div className="home-grid"><section className="surface p-5 md:p-7"><div className="section-heading"><h2>Les dernières commandes</h2><Link href="/orders" className="subtle-link">Tout voir<ArrowRight size={14}/></Link></div><LoadState query={orders} empty="Aucune commande à afficher."/><div className="order-summary">{orders.data?.map(o=><Link href="/orders" key={o.id}><div><strong>{o.title||o.client_name||o.client_username||`Commande ${o.id}`}</strong><small>{o.created_at?new Date(o.created_at).toLocaleDateString('fr-FR'):''}</small></div><span className="status-chip">{statusLabel[o.status]||o.status||'À consulter'}</span><ArrowRight size={14}/></Link>)}</div></section><section className="surface p-5 md:p-7"><div className="section-heading"><h2>Avancer ensemble</h2><Link href="/leaderboard" className="subtle-link">Progression<ArrowRight size={14}/></Link></div><p className="text-sm text-muted-foreground mt-2 mb-5">Retrouvez votre équipe et vos récompenses.</p>{team.isLoading?<p role="status">Chargement…</p>:team.error?<p role="alert">Équipe momentanément indisponible.</p>:!team.leaderboard.length?<p className="empty-copy">Aucun membre à afficher.</p>:team.leaderboard.slice(0,5).map(m=><div key={m.user_id} className="team-row"><span className="account-avatar">{m.username?.slice(0,2)}</span><div className="flex-1"><span className="text-sm">{m.username}</span><p className="text-xs text-muted-foreground">{m.isOnline?'En ligne':'Hors ligne'}</p></div><span className="text-xs text-muted-foreground">{Number(m.xp_total||0).toLocaleString('fr-FR')} pts</span></div>)}</section></div>
    {user?.role==='admin'&&<LeadValidation/>}
  </div></DashboardLayout>;
}
