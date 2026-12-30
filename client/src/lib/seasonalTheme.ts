export type SeasonalTheme = {id:string;label:string;motif:'snow'|'petal'|'leaf'|'ember'|'confetti'|'light'|'ribbon';colors:string[]};
const make=(id:string,label:string,motif:SeasonalTheme['motif'],colors:string[]):SeasonalTheme=>({id,label,motif,colors});
export const seasonalThemes = {
 winter:make('winter','Hiver','snow',['#e8eff6','#bdcddd','#ffffff']),
 christmas:make('christmas','Noël','snow',['#f0f3f6','#e1cb9f','#ffffff']),
 newyear:make('newyear','Nouvel An','confetti',['#dcbf84','#f2dfb6','#b68d5a']),
 epiphany:make('epiphany','Épiphanie','light',['#d7b97e','#f3dfb2','#aa854f']),
 candlemas:make('candlemas','Chandeleur','light',['#dfac68','#edcc8f','#f4e3b9']),
 carnival:make('carnival','Mardi gras','confetti',['#9974a7','#c49b5c','#739889']),
 valentine:make('valentine','Saint-Valentin','petal',['#a83460','#da7894','#edb4c3']),
 grandmothers:make('grandmothers','Fête des grands-mères','petal',['#d4a0b7','#d6c6b0','#9e827d']),
 women:make('women','Journée des droits des femmes','ribbon',['#ab83bd','#e4c8dd','#bd98c3']),
 patrick:make('patrick','Saint-Patrick','leaf',['#6c9272','#a0ac76','#bfa476']),
 spring:make('spring','Printemps','petal',['#d9b6bd','#ebd5c9','#adbea2']),
 april:make('april','1er avril','ribbon',['#8ab1bd','#d3c3a2','#aca1c7']),
 easter:make('easter','Pâques','petal',['#cfbda5','#c6bdce','#9ebda8']),
 mayday:make('mayday','1er mai · Muguet','petal',['#f4f2df','#b9cead','#8caa86']),
 remembrance:make('remembrance','Commémoration','light',['#a7b3cd','#dedbd1','#a98587']),
 ascension:make('ascension','Ascension','light',['#e3dbbf','#b8c8d6','#f3eee1']),
 pentecost:make('pentecost','Pentecôte','petal',['#e4d7c6','#c1cbb3','#ccadb8']),
 mothers:make('mothers','Fête des mères','petal',['#c3758f','#e3b3bd','#efcebf']),
 fathers:make('fathers','Fête des pères','light',['#91aaa9','#c6b28b','#dcd2b8']),
 music:make('music','Fête de la musique','ribbon',['#b99ac9','#dcb2c4','#d4c08f']),
 pride:make('pride','Fiertés','ribbon',['#c87c83','#c6a366','#aabb7a','#7fada6','#8c9bbb','#aa8fb9']),
 summer:make('summer','Été','light',['#e0c397','#efdbb9','#d4b8a2']),
 national:make('national','14 juillet','confetti',['#849dc9','#e4dfd5','#b8717a']),
 assumption:make('assumption','Assomption','light',['#c8d8e6','#e8dfce','#b4c4d2']),
 autumn:make('autumn','Automne','leaf',['#b37342','#c59b56','#8e4939','#9b8055']),
 grandparents:make('grandparents','Fête des grands-pères','leaf',['#be955c','#a26a43','#bba27b']),
 halloween:make('halloween','Halloween','ember',['#cd854a','#a46c43','#9c7d91']),
 allsaints:make('allsaints','Toussaint','light',['#c4b393','#d3c7b1','#a18e76']),
 nicholas:make('nicholas','Saint-Nicolas','snow',['#d8dfeb','#d8bc86','#ece8df']),
} satisfies Record<string,SeasonalTheme>;
const themes=seasonalThemes;
export type ThemeId=keyof typeof seasonalThemes;
const DAY=86400000;
export function easterUTC(year:number){
 const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;
 return Date.UTC(year,Math.floor(n/31)-1,n%31+1);
}
const sunday=(year:number,month:number,n:number)=>{const first=new Date(Date.UTC(year,month-1,1));return 1+(7-first.getUTCDay())%7+7*(n-1);};
export function seasonalTheme(now=new Date()):SeasonalTheme {
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now);
 const value=(type:string)=>Number(parts.find(p=>p.type===type)?.value);
 const y=value('year'),month=value('month'),day=value('day'),date=Date.UTC(y,month-1,day),easter=easterUTC(y),offset=(date-easter)/DAY;
 // Exact celebrations take priority over broader seasonal windows.
 if(month===1&&day===6)return themes.epiphany;
 if(month===2&&day===2)return themes.candlemas;
 if(offset===-47)return themes.carnival;
 if(month===3&&day===sunday(y,3,1))return themes.grandmothers;
 if(month===3&&day===8)return themes.women;
 if(month===3&&day>=16&&day<=17)return themes.patrick;
 if(month===4&&day===1)return themes.april;
 if(offset>=-2&&offset<=1)return themes.easter;
 if(month===5&&day===1)return themes.mayday;
 if((month===5&&day===8)||(month===11&&day===11))return themes.remembrance;
 if(offset===39)return themes.ascension;
 if(offset===49||offset===50)return themes.pentecost;
 let mothers=Date.UTC(y,4,31-new Date(Date.UTC(y,4,31)).getUTCDay());
 if(mothers===easter+49*DAY)mothers+=7*DAY;
 if(date===mothers)return themes.mothers;
 if(month===6&&day===sunday(y,6,3))return themes.fathers;
 if(month===6&&day===21)return themes.music;
 if(month===6&&day>=27&&day<=28)return themes.pride;
 if(month===7&&day>=13&&day<=14)return themes.national;
 if(month===8&&day===15)return themes.assumption;
 if(month===10&&day===sunday(y,10,1))return themes.grandparents;
 if(month===11&&day===1)return themes.allsaints;
 if(month===12&&day===6)return themes.nicholas;
 if((month===12&&day===31)||(month===1&&day<=3))return themes.newyear;
 if(month===12&&day>=15)return themes.christmas;
 if(month===2&&day>=10&&day<=15)return themes.valentine;
 if(month===10&&day>=25)return themes.halloween;
 if(month===12||month<=2)return themes.winter;
 if(month<=5)return themes.spring;
 if(month<=8)return themes.summer;
 return themes.autumn;
}
