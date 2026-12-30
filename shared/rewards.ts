export const REWARD_RULES_VERSION = 1;
// Existing wheel milestones, expressed directly in weekly Stripchat tokens.
export const PRIZES = [
 {id:'paye',label:'Prime hebdomadaire à valider',threshold:2000,weight:20},
 {id:'uno',label:'Une partie de Uno',threshold:3000,weight:15},
 {id:'cafe',label:'Un café',threshold:5000,weight:15},
 {id:'moto',label:'Balade à moto',threshold:9000,weight:15},
 {id:'restaurant',label:'Restaurant ensemble',threshold:14000,weight:12},
 {id:'bisou',label:'Un bisou',threshold:24000,weight:7},
 {id:'calin',label:'Un câlin',threshold:27000,weight:5},
 {id:'surprise',label:'Surprise à choisir ensemble',threshold:30000,weight:2},
 {id:'hotel',label:'Hôtel et restaurant',threshold:40000,weight:1},
] as const;
export const MILESTONES = [
 {id:'breakfast',threshold:5000,label:'Petit-déjeuner offert'},
 {id:'giftcard',threshold:10000,label:'Carte cadeau de 20 €'},
 {id:'bonus',threshold:30000,label:'Prime de 100 €'},
] as const;
export function eligiblePrizes(tokens:number){return PRIZES.filter(p=>tokens>=p.threshold);}
export function totalWeight(prizes:readonly {weight:number}[]){return prizes.reduce((n,p)=>n+p.weight,0);}
export function selectReward(tokens:number,ticket:number){
 const pool=eligiblePrizes(tokens),total=totalWeight(pool);
 if(!Number.isSafeInteger(tokens)||tokens<0||!Number.isInteger(ticket)||ticket<0||ticket>=total)throw new RangeError('Invalid reward input');
 let edge=0;for(const prize of pool){edge+=prize.weight;if(ticket<edge)return prize;}
 throw new RangeError('No eligible reward');
}
export function rewardRotation(tokens:number,id:string,pool:readonly {id:string;weight:number}[]=eligiblePrizes(tokens)){
 const total=totalWeight(pool);let start=0;
 for(const p of pool){if(p.id===id)return (360-(start+p.weight/2)/total*360)%360;start+=p.weight;}
 return 0;
}
export function parisDate(date=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
 return `${parts.find(p=>p.type==='year')!.value}-${parts.find(p=>p.type==='month')!.value}-${parts.find(p=>p.type==='day')!.value}`;
}
export function shiftDate(day:string,days:number){const d=new Date(`${day}T12:00:00Z`);d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);}
export function weekKey(date=new Date()){
 const day=parisDate(date),weekday=new Date(`${day}T12:00:00Z`).getUTCDay();
 return shiftDate(day,-((weekday+6)%7));
}
export function validWeek(value:string){return /^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(`${value}T12:00:00Z`).getUTCDay()===1&&new Date(`${value}T12:00:00Z`).toISOString().slice(0,10)===value;}
