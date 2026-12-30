import {DashboardLayout} from '@/components/DashboardLayout';
import {useAgencyCalendar} from '@/hooks/useAgencyCalendar';
import {Button} from '@/components/ui/button';
export default function CalendarPage(){
 const calendar=useAgencyCalendar();
 return <DashboardLayout><header className="page-heading"><div><p className="eyebrow">MON RYTHME</p><h1>Mon calendrier.</h1></div></header>{calendar.isLoading?<p role="status">Chargement du calendrier…</p>:calendar.isError?<div role="alert"><p>Le calendrier n’a pas pu être chargé.</p><Button onClick={()=>calendar.refetch()}>Réessayer</Button></div>:calendar.data?<iframe title="Calendrier de la modèle" src={calendar.data} className="calendar-full"/>:<p className="surface p-8">Le calendrier n’est pas encore configuré. Ajoutez son lien dans le profil.</p>}</DashboardLayout>;
}
