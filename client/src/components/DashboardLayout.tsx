import { useState } from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, ShoppingCart, Calendar, CheckSquare, HardDrive, FileText, AlertCircle, LogOut, User, Clock, MessageSquare, Users, Briefcase, Sparkles, Trophy, Menu, Wallet, ArrowUpRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { HeartbeatTracker } from "@/components/HeartbeatTracker";
import { useGlobalUnread } from "@/hooks/useGlobalUnread";
import { NotificationCenter } from "@/components/NotificationCenter";
import { queryClient } from "@/lib/queryClient";

const navigation = [
  { group: "Au quotidien", items: [
    { label: "Aujourd’hui", href: "/", icon: LayoutDashboard },
    { label: "Mes tâches", href: "/tasks", icon: CheckSquare },
    { label: "Commandes", href: "/orders", icon: ShoppingCart },
    { label: "Messages", href: "/messages", icon: MessageSquare },
    { label: "Calendrier", href: "/calendar", icon: Calendar },
  ]},
  { group: "Mon espace", items: [
    { label: "Drive", href: "/drive", icon: HardDrive },
    { label: "Ressources", href: "/resources", icon: FileText },
    { label: "Projets", href: "/projects", icon: Briefcase },
    { label: "IA Studio", href: "/ai-studio", icon: Sparkles },
    { label: "Équipe", href: "/models", icon: Users },
    { label: "Progression & récompenses", href: "/leaderboard", icon: Trophy },
  ]},
  { group: "Administration", admin: true, items: [
    { label: "Finances", href: "/finances", icon: Wallet },
    { label: "Réclamations", href: "/complaints", icon: AlertCircle },
    { label: "Journal d’activité", href: "/logs", icon: Clock },
  ]},
];
export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation(), { user, logout, error, isLoading } = useAuth();
  const [open, setOpen] = useState(false);
  const unread = useGlobalUnread();
  const groups = navigation.filter(g => !g.admin || user?.role === "admin");
  const title = navigation.flatMap(g => g.items).find(i => i.href === location)?.label || "Mon profil";
  const nav = <nav aria-label="Navigation principale" className="space-y-6">{groups.map(g => <div key={g.group}><p className="nav-group">{g.group}</p><div className="space-y-1">{g.items.map(i => <Link key={i.href} href={i.href} onClick={() => setOpen(false)} aria-current={location === i.href ? "page" : undefined} className={`nav-link ${location === i.href ? 'is-active' : ''}`}><i.icon size={18}/><span className="flex-1">{i.label}</span>{i.href === '/messages' && unread > 0 && <span className="unread-badge">{unread > 99 ? '99+' : unread}</span>}</Link>)}</div></div>)}</nav>;
  const brand = <Link href="/" className="brand"><span className="brand-symbol" aria-hidden="true"/><span>SB Digital<small>Votre espace de travail</small></span></Link>;
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Aller au contenu</a>
    <HeartbeatTracker/>
    <aside className="desktop-sidebar"><div className="px-6 pt-8 pb-9">{brand}</div><div className="flex-1 overflow-y-auto px-4 pb-6">{nav}</div><div className="sidebar-account"><Link href="/profile" className="flex items-center gap-3 min-w-0"><span className="account-avatar">{user?.username?.slice(0,2) || 'SB'}</span><span className="min-w-0 flex-1"><span className="block text-sm truncate">{user?.username || 'Mon compte'}</span><span className="text-xs text-muted-foreground">{user?.role === 'model' ? 'Espace modèle' : user?.role === 'admin' ? 'Administration' : 'Équipe'}</span></span><User size={16}/></Link><button className="logout-link" onClick={logout}><LogOut size={15}/> Se déconnecter</button></div></aside>
    <div className="app-body"><header className="topbar"><div className="md:hidden">{brand}</div><p className="hidden md:block text-sm text-muted-foreground">Mon espace <span className="mx-3 text-white/20">/</span><span className="text-foreground">{title}</span></p><div className="flex items-center gap-2"><NotificationCenter/><Button variant="ghost" size="icon" className="md:hidden" aria-label="Ouvrir le menu" onClick={()=>setOpen(true)}><Menu size={21}/></Button><Link href="/profile" aria-label="Mon profil" className="hidden md:grid account-avatar">{user?.username?.slice(0,2) || 'SB'}</Link></div></header>
      <main id="main-content" tabIndex={-1} className="main-content">{error ? <div role="alert" className="surface p-8 space-y-4"><h1>Votre espace est momentanément indisponible.</h1><p className="text-muted-foreground">Votre session est ouverte, mais votre profil n’a pas pu être chargé.</p><Button onClick={()=>queryClient.invalidateQueries({queryKey:['/api/user']})}>Réessayer</Button><Button variant="ghost" onClick={logout}>Se déconnecter</Button></div> : isLoading ? <p role="status">Chargement de votre espace…</p> : children}</main>
      <footer className="workspace-footer"><span>SB Digital · Un espace pour avancer ensemble.</span><Link href="/resources">Besoin d’aide <ArrowUpRight size={13}/></Link></footer>
    </div>
    <nav className="mobile-dock" aria-label="Accès rapides">{navigation[0].items.filter(i => ['/', '/tasks', '/orders', '/messages'].includes(i.href)).map(i=><Link key={i.href} href={i.href} aria-current={location===i.href?'page':undefined} className={location===i.href?'is-active':''}><i.icon size={20}/><span>{i.label}</span></Link>)}</nav>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="mobile-navigation max-w-sm max-h-[85dvh] overflow-y-auto"><DialogTitle>SB Digital</DialogTitle><DialogDescription>Tous vos outils au même endroit.</DialogDescription>{nav}<Link href="/profile" className="nav-link" onClick={()=>setOpen(false)}><User size={18}/>Mon profil</Link><Button variant="outline" onClick={logout}><LogOut size={16}/>Se déconnecter</Button></DialogContent></Dialog>
  </div>;
}
