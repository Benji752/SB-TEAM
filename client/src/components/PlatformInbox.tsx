import {useEffect,useState} from 'react';
import {ArrowUpRight,Layers3,MessageCircle} from 'lucide-react';
import {useAuth} from '@/hooks/use-auth';
const platforms=[
 {id:'vtc',name:'VendsTaCulotte',short:'VTC',url:'https://www.vends-ta-culotte.com/',tone:'vtc'},
 {id:'stripchat',name:'Stripchat',short:'SC',url:'https://stripchat.com/',tone:'stripchat'},
 {id:'snapchat',name:'Snapchat',short:'SN',url:'https://web.snapchat.com/',tone:'snapchat'},
];
type Visits=Record<string,string>;
export default function PlatformInbox(){
 const {user}=useAuth();const [visits,setVisits]=useState<Visits>({});
 const key=`sb-platform-visits:${user?.id||'guest'}`;
 useEffect(()=>{setVisits({});try{const saved=JSON.parse(localStorage.getItem(key)||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved)){setVisits(Object.fromEntries(Object.entries(saved).filter(([id,time])=>platforms.some(p=>p.id===id)&&typeof time==='string'&&Number.isFinite(Date.parse(time)))) as Visits);}}catch{}},[key]);
 function opened(id:string){const next={...visits,[id]:new Date().toISOString()};setVisits(next);try{localStorage.setItem(key,JSON.stringify(next));}catch{}}
 return <section className="platform-inbox" aria-labelledby="platform-inbox-title"><div className="inbox-intro"><span className="inbox-symbol"><Layers3 size={24}/></span><p className="eyebrow">UN POINT DE DÉPART POUR VOS ÉCHANGES</p><h2 id="platform-inbox-title">Mes messageries,<br/><span>au même endroit.</span></h2><p>Ouvrez vos plateformes et retrouvez vos conversations.</p><details className="inbox-connection-info"><summary>Pourquoi les non-lus ne s’affichent pas encore ?</summary><p>Ces sites ne sont pas reliés à SB Digital. Le compteur reste inconnu tant qu’un accès compatible n’est pas connecté. L’heure ci-dessous indique seulement votre dernière ouverture depuis cet appareil, pas la lecture des messages.</p></details></div><div className="inbox-stack">{platforms.map(p=><article key={p.id} className={`inbox-sheet inbox-${p.tone}`}><div className="inbox-sheet-heading"><span className="platform-monogram" aria-hidden="true">{p.short}</span><div><h3>{p.name}</h3><span className="inbox-connection-state">Non-lus non disponibles</span></div><span className="inbox-count" aria-label="Nombre de messages non lus inconnu">—</span></div><div className="inbox-sheet-bottom"><span><MessageCircle size={13}/>{visits[p.id]?`Ouvert le ${new Date(visits[p.id]).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})} à ${new Date(visits[p.id]).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}`:'À consulter sur le site'}</span><a href={p.url} target="_blank" rel="noopener noreferrer" aria-label={`Ouvrir ${p.name} dans un nouvel onglet`} onClick={()=>opened(p.id)}>Ouvrir<ArrowUpRight size={17}/></a></div></article>)}</div></section>;
}
