import {BrandMark} from '@/components/BrandMark';
import { useState } from "react";
import { ArrowRight, ArrowLeft, Eye, EyeOff, Loader2, CheckCircle2 } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { queryClient } from "@/lib/queryClient";
export default function Landing() {
  const [email,setEmail]=useState(''), [password,setPassword]=useState('');
  const [busy,setBusy]=useState(false), [forgot,setForgot]=useState(false), [visible,setVisible]=useState(false);
  const [error,setError]=useState(''), [sent,setSent]=useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setSent(false);
    try {
      if (forgot) {
        const {error}=await supabase.auth.resetPasswordForEmail(email.trim(), {redirectTo:`${window.location.origin}/reset-password`});
        if(error) throw error; setSent(true);
      } else {
        const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
        if(error) throw error;
        queryClient.clear(); window.location.assign('/');
      }
    } catch(e:any) {
      const message = String(e?.message || '');
      setError(/invalid login|invalid credentials/i.test(message) ? 'L’adresse e-mail ou le mot de passe est incorrect.' : /confirm/i.test(message) ? 'Confirmez votre adresse e-mail avant de vous connecter.' : /rate|too many/i.test(message) ? 'Trop de tentatives. Patientez quelques minutes avant de réessayer.' : 'Le service de connexion ne répond pas. Vos identifiants n’ont pas pu être vérifiés. Réessayez dans quelques instants.');
    } finally {setBusy(false);}
  }
  return <main className="login-page"><section className="login-story"><a href="/" className="brand"><BrandMark/><span>SB Digital<small>Votre studio personnel</small></span></a><div className="login-editorial"><p className="eyebrow">VOTRE STUDIO. VOTRE RYTHME.</p><h1>La création,<br/><em>l’esprit libre.</em></h1><p>Votre contenu, vos échanges, vos prochaines étapes.<br className="hidden lg:block"/> Tout ce qu’il faut pour avancer à votre rythme.</p><div className="login-preview" aria-hidden="true"><div className="flex justify-between"><span className="text-sm">Une chose à la fois.</span><span className="text-xs text-muted-foreground">Votre espace</span></div>{['Retrouver mes priorités','Échanger avec l’équipe','Préparer la suite'].map((s,i)=><div key={s} className="preview-line"><span className={i===0?'preview-check checked':'preview-check'}>{i===0?<CheckCircle2 size={17}/>:String(i+1).padStart(2,'0')}</span><span>{s}</span><ArrowRight size={15}/></div>)}</div></div><p className="text-xs text-muted-foreground">Vos objectifs, vos projets, votre rythme.</p></section><section className="login-form-area"><div className="w-full max-w-[360px]"><p className="eyebrow mb-3">BIENVENUE CHEZ VOUS</p><h2 className="text-3xl font-semibold tracking-tight">{forgot?'Retrouver mon accès':'Ravi de vous retrouver.'}</h2><p className="text-sm text-muted-foreground mt-3 mb-8">{forgot?'Recevez un lien pour choisir un nouveau mot de passe.':'Connectez-vous pour retrouver votre espace de travail.'}</p><form onSubmit={submit} className="space-y-5"><div className="space-y-2"><Label htmlFor="email">Adresse e-mail</Label><Input id="email" type="email" autoComplete="username" placeholder="vous@exemple.fr" value={email} onChange={e=>setEmail(e.target.value)} required disabled={busy} className="h-12"/></div>{!forgot&&<div className="space-y-2"><div className="flex justify-between items-center"><Label htmlFor="password">Mot de passe</Label><button type="button" className="text-xs text-gold" onClick={()=>{setForgot(true);setError('');}}>Mot de passe oublié ?</button></div><div className="relative"><Input id="password" type={visible?'text':'password'} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required disabled={busy} className="h-12 pr-12"/><button type="button" className="absolute right-0 top-0 h-12 w-12 grid place-items-center text-muted-foreground" aria-label={visible?'Masquer le mot de passe':'Afficher le mot de passe'} onClick={()=>setVisible(!visible)}>{visible?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></div>}{error&&<p role="alert" className="form-error">{error}</p>}{sent&&<p role="status" className="form-success">Si un compte correspond à cette adresse, un lien de réinitialisation vous sera envoyé.</p>}<Button type="submit" disabled={busy} className="w-full h-12 justify-between">{busy?<><span>Un instant…</span><Loader2 size={18} className="animate-spin"/></>:<><span>{forgot?'Envoyer le lien':'Ouvrir mon espace'}</span><ArrowRight size={18}/></>}</Button>{forgot&&<button type="button" onClick={()=>{setForgot(false);setError('');setSent(false);}} className="text-sm text-muted-foreground flex items-center gap-2"><ArrowLeft size={16}/>Retour à la connexion</button>}</form><p className="text-xs text-muted-foreground mt-8 leading-relaxed">Un problème d’accès ? Contactez votre administrateur SB Digital.</p></div></section></main>;
}
