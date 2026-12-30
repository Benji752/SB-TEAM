import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Gift, RefreshCw, ChevronDown } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { WHEEL_PRIZES, TOTAL_WEIGHT, prizeRotation } from "@shared/wheel";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function RoueDeLaFortune({ roleUtilisateur }: { pointsActuels: number; roleUtilisateur: 'admin'|'model'|'staff' }) {
  const cache = useQueryClient(), { toast } = useToast();
  const [rotation, setRotation] = useState(0);
  const state = useQuery<any>({ queryKey: ["/api/wheel"], refetchOnWindowFocus: true, staleTime: 15000 });
  const requests = useQuery<any[]>({ queryKey: ["/api/wheel/requests"], enabled: roleUtilisateur === "admin", staleTime: 15000 });
  const spin = useMutation({
    mutationFn: async () => (await apiRequest("POST", "/api/wheel/spin")).json(),
    onSuccess: (draw) => {
      setRotation(r => r - r % 360 + 1440 + prizeRotation(draw.prize_id));
      cache.setQueryData(["/api/wheel"], (old: any) => ({ ...old, draw }));
      cache.invalidateQueries({ queryKey: ["/api/wheel"] });
      cache.invalidateQueries({ queryKey: ["/api/wheel/requests"] });
    },
    onError: (e: Error) => toast({ title: "Tirage non confirmé", description: e.message, variant: "destructive" }),
  });
  const review = useMutation({
    mutationFn: ({ id, status }: {id: number; status: string}) => apiRequest("PATCH", `/api/wheel/requests/${id}`, { status }),
    onSuccess: () => { cache.invalidateQueries({ queryKey: ["/api/wheel/requests"] }); cache.invalidateQueries({ queryKey: ["/api/wheel"] }); },
    onError: (e: Error) => toast({ title: "Décision non enregistrée", description: e.message, variant: "destructive" }),
  });
  let end = 0;
  const colors = ["#f43683", "#d868b6", "#8263b2", "#b84c8e", "#df92ba", "#625b8a", "#9f79ae", "#bd6f9c", "#723b66"];
  const gradient = WHEEL_PRIZES.map((p, i) => { const start = end; end += p.weight / TOTAL_WEIGHT * 360; return `${colors[i]} ${start}deg ${end}deg`; }).join(",");
  const data = state.data, draw = data?.draw;
  const eligible = data && data.points >= data.threshold && !draw;
  const statuses: Record<string,string> = { pending: "À organiser avec l’administrateur", approved: "Récompense validée", rejected: "Récompense refusée — contactez l’administrateur" };
  return <section className="surface p-5 md:p-8" aria-labelledby="wheel-title">
    <div className="section-heading"><div><p className="eyebrow">Vos récompenses</p><h2 id="wheel-title">Un objectif, une petite victoire.</h2></div><Gift className="text-gold" size={24}/></div>
    {state.isLoading ? <p role="status" className="py-8 text-muted-foreground">Chargement de vos points…</p> : state.isError ? <div role="alert" className="notice"><p>Impossible de vérifier vos points. Aucun nouveau tirage ne peut être lancé.</p><Button variant="outline" onClick={() => state.refetch()}><RefreshCw size={16}/> Réessayer</Button></div> : <div className="grid md:grid-cols-[280px_1fr] gap-8 items-center mt-6">
      <div className="relative w-64 h-64 mx-auto" aria-hidden="true">
        <ChevronDown className="absolute -top-5 left-1/2 -translate-x-1/2 z-10 text-white" size={32}/>
        <div className="reward-wheel w-full h-full rounded-full border-8 border-[#29222e]" style={{ background: `conic-gradient(${gradient})`, transform: `rotate(${rotation || (draw ? prizeRotation(draw.prize_id) : 0)}deg)` }}/>
        <div className="absolute inset-[76px] rounded-full bg-[#19151e] grid place-content-center text-center border border-white/10"><Gift className="mx-auto text-gold mb-1"/><span className="text-xs text-white/60">SB Digital</span></div>
      </div>
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">{Number(data.points).toLocaleString('fr-FR')} / {Number(data.threshold).toLocaleString('fr-FR')} points · {data.season}</p>
        <div role="progressbar" aria-label="Progression vers le tirage" aria-valuemin={0} aria-valuemax={data.threshold} aria-valuenow={Math.min(data.points, data.threshold)} className="h-1.5 bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-gold" style={{width: `${Math.min(100, data.points / data.threshold * 100)}%`}}/></div>
        {draw ? <div aria-live="polite"><p className="eyebrow">Résultat enregistré</p><h3 className="text-2xl font-semibold mt-1">{draw.prize_label}</h3><p className="text-sm text-muted-foreground mt-2">{statuses[draw.status]}</p></div> : <><h3 className="text-xl font-semibold">{eligible ? "Votre tirage est disponible." : "Le prochain objectif : 20 000 points."}</h3><p className="text-sm text-muted-foreground">{eligible ? "Le résultat sera conservé, même si vous fermez cette page." : `Encore ${Math.max(0, data.threshold-data.points).toLocaleString('fr-FR')} points pour participer.`}</p></>}
        <Button onClick={() => spin.mutate()} disabled={!eligible || spin.isPending} className="h-11">{spin.isPending ? "Enregistrement du tirage…" : draw ? "Tirage du mois effectué" : "Lancer mon tirage"}</Button>
        <p className="text-xs leading-relaxed text-muted-foreground">Un tirage par compte et par mois, dès 20 000 points. Vos points sont conservés. Les récompenses sont des propositions à valider avec l’administrateur ; aucun paiement ni réservation n’est automatique.</p>
      </div>
    </div>}
    <details className="mt-8 border-t border-white/10 pt-4"><summary className="cursor-pointer text-sm font-medium">Règles et probabilités</summary><p className="text-sm text-muted-foreground my-3">Les secteurs représentent les chances réelles. Le serveur choisit et enregistre le résultat avant l’animation. Le mois suit l’heure de Paris ; réinitialiser les points ne donne pas un second tirage.</p><ul className="grid sm:grid-cols-2 gap-2">{WHEEL_PRIZES.map(p => <li key={p.id} className="flex justify-between gap-3 text-sm text-muted-foreground"><span>{p.label}</span><span>{(100*p.weight/TOTAL_WEIGHT).toLocaleString('fr-FR',{maximumFractionDigits:2})} %</span></li>)}</ul></details>
    {!!data?.history?.length && <details className="mt-4"><summary className="cursor-pointer text-sm font-medium">Mes précédents résultats</summary><ul className="mt-3 space-y-3">{data.history.map((d:any)=><li key={d.id} className="text-sm"><span className="text-muted-foreground mr-3">{d.season}</span>{d.prize_label}<span className="block text-xs text-muted-foreground">{statuses[d.status]}</span></li>)}</ul></details>}
    {roleUtilisateur === 'admin' && <div className="mt-6 border-t border-white/10 pt-5"><h3 className="font-medium">Récompenses à valider</h3>{requests.isError ? <p role="alert">Impossible de charger les demandes.</p> : requests.isLoading ? <p>Chargement…</p> : !requests.data?.length ? <p className="text-sm text-muted-foreground mt-2">Aucune demande en attente.</p> : requests.data.map(d=><div key={d.id} className="flex flex-wrap gap-3 justify-between py-3"><p className="text-sm">{d.username} · {d.prize_label} <span className="text-muted-foreground">({d.season})</span></p><div className="flex gap-2"><Button size="sm" disabled={review.isPending} onClick={()=>review.mutate({id:d.id,status:'approved'})}>Valider</Button><Button size="sm" variant="outline" disabled={review.isPending} onClick={()=>review.mutate({id:d.id,status:'rejected'})}>Refuser</Button></div></div>)}</div>}
  </section>;
}
