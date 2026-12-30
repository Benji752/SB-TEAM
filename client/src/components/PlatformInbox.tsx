import {ArrowUpRight, MessageCircle} from 'lucide-react';

const platforms = [
 {id: 'vtc', name: 'VendsTaCulotte', url: 'https://www.vends-ta-culotte.com/'},
 {id: 'stripchat', name: 'Stripchat', url: 'https://stripchat.com/'},
 {id: 'snapchat', name: 'Snapchat', url: 'https://web.snapchat.com/'},
];

export default function PlatformInbox() {
 return <aside className="message-reminder" aria-labelledby="message-reminder-title">
  <div className="message-reminder-heading"><MessageCircle size={18} aria-hidden="true"/><h2 id="message-reminder-title">N’oublie pas tes messages</h2></div>
  <nav aria-label="Messageries des plateformes">{platforms.map(platform =>
   <a key={platform.id} href={platform.url} target="_blank" rel="noopener noreferrer" aria-label={`Ouvrir ${platform.name} dans un nouvel onglet`}>
    <span className={`message-platform-dot message-platform-${platform.id}`} aria-hidden="true"/>
    <span>{platform.name}</span><ArrowUpRight size={15} aria-hidden="true"/>
   </a>
  )}</nav>
 </aside>;
}
