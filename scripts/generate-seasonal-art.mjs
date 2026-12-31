import {writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../client/public/seasonal/',import.meta.url));mkdirSync(dir,{recursive:true});
// Original vector props: shaded material, no emoji or external illustration assets.
const defs=`<defs>
<linearGradient id="rose" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fb9cb9"/><stop offset=".4" stop-color="#cd4b7f"/><stop offset="1" stop-color="#702745"/></linearGradient>
<linearGradient id="orange" x1="0" y1="0" x2="1" y2=".4"><stop stop-color="#9d4228"/><stop offset=".42" stop-color="#f5a450"/><stop offset=".7" stop-color="#d57c37"/><stop offset="1" stop-color="#7e3628"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f5deb0"/><stop offset=".4" stop-color="#c6a066"/><stop offset="1" stop-color="#7c5938"/></linearGradient>
<linearGradient id="pine" x1="0" y1="0" x2="1" y2=".8"><stop stop-color="#89a995"/><stop offset=".45" stop-color="#426e5c"/><stop offset="1" stop-color="#234c42"/></linearGradient>
<linearGradient id="paper" x2=".7" y2="1"><stop stop-color="#fff1de"/><stop offset="1" stop-color="#c6a9a5"/></linearGradient>
<linearGradient id="metal" x2="1" y2=".3"><stop stop-color="#262332"/><stop offset=".5" stop-color="#5e5665"/><stop offset="1" stop-color="#191824"/></linearGradient>
<radialGradient id="light"><stop stop-color="#fff2bd"/><stop offset=".5" stop-color="#edb25e"/><stop offset="1" stop-color="#b15b31"/></radialGradient>
<radialGradient id="glass" cx=".3" cy=".2"><stop stop-color="#e7f3ff" stop-opacity=".6"/><stop offset=".7" stop-color="#a9c8dc" stop-opacity=".12"/><stop offset="1" stop-color="#c5e0e9" stop-opacity=".4"/></radialGradient>
<filter id="shadow" x="-.5" y="-1" width="2" height="3"><feGaussianBlur stdDeviation="3"/></filter>
</defs>`;
const g=(art,x,y,s=1,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${art}</g>`;
const shadow=(x,y,rx=36)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="4" fill="#241722" opacity=".21" filter="url(#shadow)"/>`;
const heart=`<path d="M0 15C-48-15-35-43-13-34Q-3-31 0-23Q13-47 32-32C53-12 21 5 0 15Z" fill="url(#rose)"/><path d="M-24-26Q-13-33-8-24" stroke="#ffd6e5" stroke-width="3" opacity=".55" fill="none" stroke-linecap="round"/>`;
const ribbon=`<path d="M-3 0C-42-34-47 4-6 4C29-25 43 2 3 6M-3 4Q-4 23-19 33M3 5Q8 23 25 27" fill="none" stroke="url(#gold)" stroke-width="7" stroke-linecap="round"/><ellipse cy="4" rx="6" ry="5" fill="#dec28c"/>`;
const gift=`<path d="M-32-37 0-48 34-36V0L0 12-32 0Z" fill="url(#rose)"/><path d="M0-25 34-36V0L0 12Z" fill="#722744" opacity=".35"/><path d="M-36-40 0-53 38-40 1-27Z" fill="#e594ae"/><path d="M-36-40V-32L1-18 38-32V-40L1-27Z" fill="#c2587e"/><path d="M-8-49 4-53 13-48-19-35-19 4-27 1V-38ZM-12-47 22-35V4L13 7V-31L-20-44Z" fill="url(#gold)"/>${g(ribbon,0,-53,.6)}`;
const fir=`<path d="M-4-7H4V10H-4Z" fill="#78543e"/><path d="M0-112-23-73-14-73-34-40-23-41-47-5Q0 6 47-5L23-41 34-40 14-73 23-73Z" fill="url(#pine)"/><path d="M0-105V-5" stroke="#c6d6ad" stroke-opacity=".15"/><path d="M-17-70Q-4-61 20-67M-28-39Q0-25 32-36M-37-11Q4 4 41-9" stroke="#d7be8e" stroke-width="1.5" fill="none"/><g fill="#dcb77d"><circle cx="-9" cy="-66" r="3"/><circle cx="22" cy="-34" r="3"/><circle cx="-25" cy="-16" r="3"/></g><g fill="#d07293"><circle cx="12" cy="-47" r="3.5"/><circle cx="5" cy="-13" r="3.5"/></g><path d="m0-124 3 8 9 1-7 5 2 9-7-5-7 5 2-9-7-5 9-1Z" fill="url(#gold)"/>`;
const pumpkin=`<path d="M-4-61Q-10-77 0-82L5-80Q-3-72 5-61" fill="#69816a"/><ellipse cy="-28" rx="47" ry="34" fill="url(#orange)"/><ellipse cy="-28" rx="33" ry="35" fill="none" stroke="#7c3626" stroke-opacity=".3" stroke-width="2"/><ellipse cy="-28" rx="16" ry="35" fill="none" stroke="#ffe0a2" stroke-opacity=".2" stroke-width="2"/><path d="m-27-33 12-8 3 13Zm39 5 3-13 12 8ZM-23-16l12 4 5-3 7 6 7-6 6 2 10-4Q10 10-10 0Z" fill="#643129"/><path d="m-25-32 10-6 2 9Zm39 3 2-9 9 6ZM-19-13l9 4 5-3 6 6 7-6 5 2 7-3Q5 3-9-2Z" fill="url(#light)"/>`;
const lantern=`<path d="M-13-91Q-17-120 0-120T13-91" fill="none" stroke="#8d7b6c" stroke-width="3"/><path d="M-25-85-12-103H12L25-85Z" fill="url(#metal)"/><rect x="-25" y="-85" width="50" height="74" rx="5" fill="url(#metal)"/><rect x="-18" y="-77" width="36" height="57" rx="2" fill="url(#light)"/><path d="M-5-24V-47H5V-24" fill="#fbe3bb"/><path d="M0-47Q-9-57 1-66Q8-54 0-47Z" fill="#fff1bb"/><path d="M-21-83 20-17M21-83-20-17" stroke="#3b3440" stroke-width="3"/><path d="M-29-12H29V-4H-29Z" fill="url(#metal)"/>`;
const bat=`<path d="M0 0Q-10-9-28-5L-22 8Q-15 2-10 12Q-5 5 0 13Q5 5 10 12Q15 2 22 8L28-5Q10-9 0 0ZM-4 0-5-7 0-4 5-7 4 0" fill="#776680"/>`;
const envelope=`<path d="M-51-51H51V12H-51Z" fill="url(#paper)"/><path d="m-51-51 51 35 51-35" fill="#edc8cb"/><path d="m-51 12 41-31M51 12 10-19" stroke="#be999f" fill="none"/><path d="M-51-51 51-51 0-16Z" fill="#f5dedb"/><circle cy="-16" r="10" fill="url(#rose)"/>${g(heart,0,-16,.14)}`;
const rose=`<path d="M0 0Q-8-34 2-66" stroke="#5d826c" stroke-width="3" fill="none"/><path d="M-3-24Q-29-41-25-49Q-3-49-3-24ZM-2-41Q21-54 20-65Q0-64-2-41Z" fill="url(#pine)"/><g transform="translate(2 -70)"><path d="M-16-9Q-9-25 5-17Q23-20 21-4Q29 11 10 19Q-7 27-16 11Q-29 1-16-9Z" fill="url(#rose)"/><path d="M-14-7Q13-20 14 2Q-8 19-9 1Q8-7 8 7" fill="none" stroke="#f2a6bd" stroke-width="2" opacity=".65"/></g>`;
const bell=`<path d="M-5-64Q-10-77 0-77T5-64" fill="none" stroke="#d1b078" stroke-width="3"/><path d="M-27-9Q-16-21-17-45Q-17-65 0-65T17-45Q16-21 27-9Z" fill="url(#gold)"/><ellipse cy="-9" rx="29" ry="6" fill="#8c613d"/><ellipse cy="-10" rx="24" ry="3" fill="#533b30"/><circle cy="-7" r="6" fill="#dcb77d"/><path d="M-9-51Q-13-39-11-29" stroke="#fff0c7" opacity=".6" stroke-width="3" fill="none"/>`;
const egg=`<path d="M0-54C-22-54-35-10-25 3Q0 20 25 3C35-10 22-54 0-54Z" fill="url(#paper)"/><path d="M-25-21Q0-12 25-21M-28-8Q0 2 28-8" stroke="#b68ca7" stroke-width="4"/><g fill="#d4ad75"><circle cx="-9" cy="-34" r="2"/><circle cx="9" cy="-34" r="2"/></g>`;
const umbrella=`<path d="M0-82V13" stroke="#a88b67" stroke-width="3"/><path d="M-66-76Q-34-119 0-118Q34-119 66-76Q49-88 33-76Q16-88 0-76Q-17-88-33-76Q-49-88-66-76Z" fill="#de829e"/><path d="M0-118Q-25-108-33-76Q-17-88 0-76Q16-88 33-76Q25-108 0-118Z" fill="#f2d8be"/><path d="M0-118V-76" stroke="#f8e9d8" stroke-opacity=".6"/><circle cy="-119" r="3" fill="#cead7c"/>`;
const chair=`<path d="m-28 4 36-55M28 4-18-62" stroke="#c5a17b" stroke-width="4"/><path d="m-18-62 38 7-12 40-38-7Z" fill="#e5c1a8"/><path d="m-10-60 8 2-12 39-8-1Zm17 4 8 1-12 40-8-2Z" fill="#ab697e"/><path d="m-30-22 38 7 15 9-36-7Z" fill="#c08592"/>`;
const shell=`<path d="M0 7Q-34-4-29-22Q-27-30-18-30Q-15-43-5-40Q4-47 12-37Q25-39 27-28Q40-24 34-11Z" fill="url(#paper)"/><path d="M0 7-18-30M0 7-5-39M0 7 12-37M0 7 26-28" stroke="#bb8e80" stroke-width="1" opacity=".6"/>`;
const candle=`<ellipse cy="2" rx="22" ry="5" fill="#ad8c68"/><rect x="-16" y="-62" width="32" height="63" rx="4" fill="url(#paper)"/><ellipse cy="-62" rx="16" ry="4" fill="#e7d5bb"/><path d="M-10-60v17q4 8 6 0v-15M7-61v10q3 8 5 0v-10" fill="#f8e8d0"/><path d="M0-64v-8" stroke="#66503e"/><path d="M0-71Q-13-82 1-98Q11-83 0-71Z" fill="url(#light)"/>`;
const leaf=`<path d="M0 0C-33-6-41-29-30-49C-7-47 10-27 0 0Z" fill="url(#gold)"/><path d="M0 8Q-3-20-26-43M-4-13-22-18M-10-25-11-37" stroke="#896340" stroke-width="1.4" fill="none"/>`;
const mushroom=`<path d="M-6-28Q-11-12-6 4Q0 9 9 3L6-28Z" fill="url(#paper)"/><path d="M-33-26Q-26-65 0-61Q24-60 33-26Q0-10-33-26Z" fill="url(#orange)"/><g fill="#e6c9a5" opacity=".8"><ellipse cx="-13" cy="-43" rx="5" ry="3"/><ellipse cx="10" cy="-47" rx="4" ry="3"/><ellipse cx="20" cy="-31" rx="3" ry="2"/></g>`;
const flower=`<path d="M0 2V-60M0-19Q-22-21-22-39Q-2-35 0-19M0-34Q22-36 22-50Q3-47 0-34" stroke="#72977a" stroke-width="2.5" fill="url(#pine)"/><path d="M-19-74-8-63 0-82 8-63 19-74Q24-46 0-42Q-24-46-19-74Z" fill="url(#rose)"/>`;
const vase=`<path d="M-18-57H18Q13-36 25-17Q32 12 0 13Q-32 12-25-17Q-13-36-18-57Z" fill="url(#paper)"/><path d="M-13-47Q-4-22-18-10" stroke="#fff4e3" stroke-width="3" opacity=".5" fill="none"/>`;
const crown=`<path d="M-43-34-31-16-18-39 0-16 18-39 31-16 43-34 36 4H-36Z" fill="url(#gold)"/><path d="M-36-4H36" stroke="#f6dfb1" stroke-width="2"/><g fill="#e9c48e"><circle cx="-43" cy="-34" r="3"/><circle cx="-18" cy="-39" r="3"/><circle cx="18" cy="-39" r="3"/><circle cx="43" cy="-34" r="3"/></g>`;
const pancakes=`<ellipse cy="5" rx="53" ry="11" fill="#cfc6c3"/><g fill="url(#gold)" stroke="#a27649" stroke-width="1"><ellipse cy="-3" rx="41" ry="10"/><ellipse cy="-10" rx="41" ry="10"/><ellipse cy="-17" rx="41" ry="10"/><ellipse cy="-24" rx="41" ry="10"/></g><path d="m-11-29 13-6 14 5-13 8Z" fill="#f3d9a1"/><path d="M-29-23Q-20-34-3-25T27-25Q36-17 30-7" fill="none" stroke="#b36e3b" stroke-width="4" stroke-linecap="round"/>`;
const mask=`<path d="M-57-25Q-28-44 0-18Q28-44 57-25L46 8Q15 25 0 3Q-15 25-46 8Z" fill="url(#rose)"/><path d="M-45-15Q-27-25-10-8Q-25 9-42-4Zm90 0Q27-25 10-8Q25 9 42-4Z" fill="#32283e"/><path d="M-53-24Q-27-39 0-16Q27-39 53-24" stroke="#dfbd81" stroke-width="2" fill="none"/>`;
const clover=`<path d="M0 2Q5 18-10 25" stroke="#71916e" stroke-width="3" fill="none"/><g fill="url(#pine)"><path d="M0 0Q-35-1-24-24Q-9-39 0 0Z"/><path d="M0 0Q-7-40 14-34Q35-22 0 0Z"/><path d="M0 0Q39-18 35 6Q24 30 0 0Z"/></g>`;
const dove=`<path d="M-39-13Q-7-8-22-54Q10-35 10-9Q23-25 34-17L47-12 33-7Q23 19-2 17L-34 29-20 9Z" fill="url(#paper)"/><path d="M-23-42Q5-20-4 3" fill="none" stroke="#c3b9b1" stroke-width="1.4"/><circle cx="29" cy="-13" r="1.5" fill="#756668"/>`;
const fish=`<path d="M-35-8-55-27V13L-35-3Q0-40 36-7Q1 23-35-8Z" fill="#88aebb"/><path d="M-7-23Q2-38 15-24" fill="#c5d5cf"/><path d="M-5-20Q8-8-5 8M-18-18Q-6-7-18 6" stroke="#d1d9cb" stroke-width="2" fill="none"/><circle cx="22" cy="-9" r="2.5" fill="#344f5b"/>`;
const speaker=`<rect x="-25" y="-80" width="50" height="85" rx="6" fill="url(#metal)"/><circle cy="-23" r="17" fill="#211e2b" stroke="#ad86a6" stroke-width="2"/><circle cy="-23" r="8" fill="#665167"/><circle cy="-61" r="8" fill="#291e2b" stroke="#b8a19a"/>`;
const note=`<path d="M0 0V-49L30-57V-11M0-40 30-48" fill="none" stroke="#d5b5c9" stroke-width="6"/><ellipse cx="-7" cy="1" rx="11" ry="7" fill="#d5b5c9" transform="rotate(-20)"/><ellipse cx="24" cy="-3" rx="11" ry="7" fill="#d5b5c9" transform="rotate(-20)"/>`;
const flag=(colors)=>`<path d="M-28 12V-87" stroke="#ae967e" stroke-width="2.5"/>${colors.map((c,i)=>`<path d="M-27 ${-86+i*45/colors.length}Q0 ${-97+i*45/colors.length} 31 ${-86+i*45/colors.length}V${-86+(i+1)*45/colors.length}Q0 ${-97+(i+1)*45/colors.length}-27 ${-86+(i+1)*45/colors.length}Z" fill="${c}"/>`).join('')}`;
const frenchFlag=`<path d="M-28 12V-87" stroke="#ae967e" stroke-width="2.5"/><path d="M-27-86Q-17-90-8-90V-45Q-17-45-27-41Z" fill="#7d96b7"/><path d="M-8-90Q2-91 12-89V-44Q2-46-8-45Z" fill="#e7e0d2"/><path d="M12-89Q22-88 31-86V-41Q22-43 12-44Z" fill="#bc7b86"/>`;
const lily=`<path d="M0 9Q-8-66 16-75M2-27Q-22-57-24-65Q-36-27 0 6M4-37Q19-55 27-52Q24-20 4 4" fill="url(#pine)" stroke="#759577" stroke-width="2"/><g fill="url(#paper)">${[[-1,-57],[13,-68],[20,-55],[4,-42],[19,-40]].map(([x,y])=>`<path d="M${x} ${y}q-6 0-6 8l-3 4q9-4 17 0l-3-4q0-8-5-8Z"/>`).join('')}</g>`;
const bowtie=`<path d="M-37-26 0-10 37-26V14L0-2-37 14Z" fill="url(#pine)"/><rect x="-6" y="-15" width="12" height="18" rx="3" fill="#aeb3a0"/>`;
const spark=`<path d="M0-15V-5M0 5V15M-15 0H-5M5 0H15M-10-10-4-4M4 4 10 10M10-10 4-4M-4 4-10 10" stroke="#cfb17d" stroke-width="1.5" stroke-linecap="round"/>`;
const glass=`<path d="M-16-70H16Q23-27 0-25Q-23-27-16-70Z" fill="url(#glass)" stroke="#e8d8c0" stroke-opacity=".5"/><path d="M-15-55H15Q19-28 0-27Q-19-28-15-55Z" fill="#b78a5b" opacity=".65"/><path d="M0-25V4M-14 5H14" stroke="#e0cba9" stroke-width="2"/><g fill="#ead4aa"><circle cx="-4" cy="-39" r="1.5"/><circle cx="5" cy="-47" r="1"/></g>`;
const scenes={
 halloween:shadow(128,160,79)+g(lantern,162,155,.95)+g(pumpkin,84,151,.9)+g(pumpkin,202,157,.42)+g(bat,65,41,.65,-12)+g(bat,109,24,.4,9),
 valentine:shadow(130,160,80)+g(envelope,119,145,.9,-6)+g(heart,166,81,.94,12)+g(rose,62,153,.85,-17)+g(gift,198,154,.5),
 christmas:shadow(130,162,77)+g(fir,144,153,1.08)+g(gift,79,148,.72,-5)+g(gift,188,153,.5)+g(bell,50,154,.47,-12),
 winter:shadow(130,161,70)+g(fir,165,155,.82)+`<circle cx="96" cy="111" r="41" fill="url(#glass)" stroke="#d6e5e9" stroke-opacity=".35"/>`+g(fir,96,137,.49)+`<path d="M60 145H133L139 160H54Z" fill="url(#paper)"/><path d="M64 100Q65 78 87 76" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none"/>`,
 newyear:shadow(125,161,66)+g(glass,99,145,1.1,-13)+g(glass,145,145,1.1,13)+g(spark,56,66,.8)+g(spark,185,44,1)+g(ribbon,123,154,.6),
 epiphany:shadow(120,158,73)+`<ellipse cx="119" cy="145" rx="65" ry="16" fill="url(#gold)"/><path d="m70 139 91 16m-72-23 89 16m-69-22 70 14m-76 9 57-22m-80 14 47-18" stroke="#8f633f" stroke-width="1.5" opacity=".5"/>`+g(crown,126,126,1.05),
 candlemas:shadow(126,161,76)+g(pancakes,111,151,1.13)+g(candle,186,154,.62),
 carnival:shadow(124,161,67)+g(mask,120,125,1.2,-11)+g(ribbon,72,65,.66,28)+g(spark,188,64,.55),
 patrick:shadow(125,161,65)+g(clover,125,103,1.6)+g(clover,178,142,.6,28)+`<ellipse cx="86" cy="153" rx="24" ry="5" fill="url(#gold)"/>`,
 spring:shadow(128,161,65)+g(flower,95,141,1,-17)+g(flower,137,139,1.22,8)+g(flower,162,146,.92,25)+g(vase,126,151,.9),
 april:shadow(128,162,62)+g(fish,115,96,1.25,-13)+g(fish,170,140,.62,14)+`<g stroke="#9dbcc7" stroke-opacity=".5"><circle cx="182" cy="65" r="6"/><circle cx="196" cy="41" r="3"/></g>`,
 easter:shadow(129,161,80)+g(bell,122,142,1.3,-12)+g(egg,183,146,.75,12)+g(egg,65,150,.6,-15)+g(ribbon,135,58,.65),
 mayday:shadow(128,162,60)+g(lily,102,148,1.1,-8)+g(lily,143,148,1.35,12)+g(ribbon,124,145,.7),
 remembrance:shadow(127,162,60)+g(candle,121,153,1)+g(frenchFlag,165,152,.55)+g(flower,78,156,.65,-35),
 ascension:shadow(125,162,65)+g(dove,123,81,1.24,-12)+g(lily,153,156,.7,35),
 pentecost:shadow(129,162,63)+g(candle,105,154,1)+g(dove,162,79,.83,-8)+g(flower,170,157,.7,22),
 mothers:shadow(127,162,75)+g(rose,91,144,1.2,-12)+g(rose,127,148,1.35,8)+g(rose,148,148,1.12,26)+g(vase,120,152,.86)+g(heart,187,144,.4,14),
 grandmothers:shadow(126,162,73)+g(flower,103,139,1.17,-15)+g(flower,141,145,1.35,15)+g(vase,121,150,.9)+g(gift,182,151,.53),
 fathers:shadow(125,161,72)+g(gift,124,142,1.12)+g(bowtie,123,64,.94,-7),
 music:shadow(125,162,75)+g(speaker,92,155,1.1)+g(note,157,117,.85,9)+g(note,190,67,.45,-8),
 pride:shadow(128,162,75)+g(flag(['#cf797c','#d49d69','#ddc57c','#87ad89','#809dba','#ad87b4']),111,151,1.25,-8)+g(heart,178,146,.58,8),
 summer:shadow(126,163,88)+`<path d="M26 160Q80 136 120 150Q173 141 219 160Z" fill="#d4b992" opacity=".7"/>`+g(umbrella,123,148,1,-12)+g(chair,152,152,.83)+g(shell,67,156,.47,15),
 national:shadow(126,162,70)+g(frenchFlag,102,149,1.2,-8)+g(spark,183,67,1.15)+g(spark,161,119,.6)+g(ribbon,127,157,.65),
 assumption:shadow(126,162,70)+g(dove,112,83,1.2,-8)+g(lily,160,154,1,18),
 autumn:shadow(125,163,74)+g(mushroom,126,150,1.25)+g(mushroom,181,155,.7,10)+g(leaf,74,151,1.1,-30)+g(leaf,198,141,.6,53),
 grandparents:shadow(126,162,75)+g(gift,128,148,.95)+g(leaf,67,151,.9,-33)+g(bowtie,124,79,.66),
 allsaints:shadow(125,161,60)+g(candle,112,154,1.12)+g(lily,162,155,.83,19),
 nicholas:shadow(125,161,75)+g(fir,153,153,.8)+g(gift,100,150,.87)+g(bell,186,153,.65,13),
 women:shadow(126,162,67)+g(flower,107,148,1.4,-12)+g(flower,147,149,1.2,15)+`<path d="M116 154Q80 117 113 85Q146 65 149 96Q149 126 116 154L100 170M116 154 134 169" fill="none" stroke="#b391bc" stroke-width="11"/>
`,
};
for(const [id,body] of Object.entries(scenes))writeFileSync(dir+id+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180" viewBox="0 0 240 180">${defs}${body}</svg>\n`);
console.log(`Created ${Object.keys(scenes).length} original seasonal scenes.`);
const mark=(body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 48">${defs}${body}</svg>\n`;
writeFileSync(dir+'halloween-mark.svg',mark('<path d="M16 32Q27 12 35 3Q40 13 40 31Z" fill="url(#metal)"/><path d="M20 24 40 25 41 31 17 31Z" fill="#b78a5b"/><path d="M5 34Q31 26 58 34Q50 44 31 40Q12 44 5 34Z" fill="url(#metal)"/><rect x="28" y="25" width="7" height="5" rx="1" fill="none" stroke="#e9c895" stroke-width="1.5"/>'));
writeFileSync(dir+'valentine-mark.svg',mark(g(heart,32,28,.62,12)));
