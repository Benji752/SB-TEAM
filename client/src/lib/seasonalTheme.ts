export type SeasonalTheme = {id:string; label:string; motif:'snow'|'sparkle'|'heart'|'egg'|'flower'|'music'|'star'|'leaf'|'moon'; colors:string[]};
const themes:Record<string,SeasonalTheme> = {
 winter:{id:'winter',label:'Neige d’hiver',motif:'snow',colors:['#ffffff','#c9deed','#ead4e4']},
 christmas:{id:'christmas',label:'Fêtes de fin d’année',motif:'snow',colors:['#ffffff','#f2d394','#f4c8dd']},
 newyear:{id:'newyear',label:'Nouvel An',motif:'sparkle',colors:['#f5d992','#ff94c0','#ffffff']},
 valentine:{id:'valentine',label:'Saint-Valentin',motif:'heart',colors:['#f43683','#ffb3d2','#e997b8']},
 easter:{id:'easter',label:'Pâques',motif:'egg',colors:['#dbb8f2','#f6df9e','#aedccc']},
 spring:{id:'spring',label:'Printemps',motif:'flower',colors:['#efb4d0','#dbc4f2','#b9d6c1']},
 music:{id:'music',label:'Fête de la musique',motif:'music',colors:['#e8b3f5','#ff97c5','#f8d595']},
 national:{id:'national',label:'14 juillet',motif:'star',colors:['#98bfff','#ffffff','#ff92a7']},
 summer:{id:'summer',label:'Éclats d’été',motif:'sparkle',colors:['#f9d99b','#ffd2b2','#e5bff3']},
 halloween:{id:'halloween',label:'Halloween',motif:'moon',colors:['#e9ad72','#c4a0e8','#eecda4']},
 autumn:{id:'autumn',label:'Feuilles d’automne',motif:'leaf',colors:['#db9d72','#cfb275','#c18587']},
};
// Gregorian Easter; used only for the Friday–Monday decorative window.
function easterUTC(year:number){
 const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;
 return Date.UTC(year,Math.floor(n/31)-1,n%31+1);
}
export function seasonalTheme(now=new Date()):SeasonalTheme {
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now);
 const value=(type:string)=>Number(parts.find(p=>p.type===type)?.value);
 const y=value('year'),month=value('month'),day=value('day');
 if((month===12&&day===31)||(month===1&&day<=3))return themes.newyear;
 if(month===12&&day>=15)return themes.christmas;
 if(month===2&&day>=10&&day<=15)return themes.valentine;
 const untilEaster=(Date.UTC(y,month-1,day)-easterUTC(y))/86400000;
 if(untilEaster>=-2&&untilEaster<=1)return themes.easter;
 if(month===6&&day>=20&&day<=22)return themes.music;
 if(month===7&&day>=13&&day<=14)return themes.national;
 if((month===10&&day>=25)||(month===11&&day===1))return themes.halloween;
 if(month===12||month<=2)return themes.winter;
 if(month<=5)return themes.spring;
 if(month<=8)return themes.summer;
 return themes.autumn;
}
