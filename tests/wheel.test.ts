import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WHEEL_PRIZES,TOTAL_WEIGHT,selectPrize,wheelSeason,prizeRotation} from '../shared/wheel';
import {creditedSeconds,presenceAward} from '../shared/presence';

test('every possible random ticket corresponds to the published odds, with no reroll',()=>{
 const counts=new Map<string,number>();
 for(let t=0;t<TOTAL_WEIGHT;t++){const p=selectPrize(t);counts.set(p.id,(counts.get(p.id)||0)+1);}
 assert.equal(counts.size,WHEEL_PRIZES.length);
 for(const p of WHEEL_PRIZES) assert.equal(counts.get(p.id),p.weight);
 assert.equal(TOTAL_WEIGHT,92);
});
test('invalid random tickets are rejected',()=>{for(const t of [-1,92,NaN,Infinity,0.5])assert.throws(()=>selectPrize(t),RangeError);});
test('the winning sector is centered under the fixed pointer',()=>{
 let start=0;
 for(const p of WHEEL_PRIZES){const angle=(start+p.weight/2)/TOTAL_WEIGHT*360;assert.ok(Math.abs((angle+prizeRotation(p.id))%360)<1e-8);start+=p.weight;}
 assert.throws(()=>prizeRotation('missing'));
});
test('monthly eligibility changes at midnight Paris, including summer time',()=>{
 assert.equal(wheelSeason(new Date('2026-12-31T22:59:59Z')),'2026-12');
 assert.equal(wheelSeason(new Date('2026-12-31T23:00:00Z')),'2027-01');
 assert.equal(wheelSeason(new Date('2026-06-30T21:59:59Z')),'2026-06');
 assert.equal(wheelSeason(new Date('2026-06-30T22:00:00Z')),'2026-07');
});
test('refresh, simultaneous tabs and long inactivity do not fabricate active time',()=>{
 const now=new Date('2026-12-30T12:00:00Z');
 assert.equal(creditedSeconds(null,now),0);
 assert.equal(creditedSeconds(now,now),0);
 assert.equal(creditedSeconds(new Date(now.getTime()-120000),now),120);
 assert.equal(creditedSeconds(new Date(now.getTime()-181000),now),0);
 assert.equal(creditedSeconds(new Date(now.getTime()+1000),now),0);
});
test('presence awards one point only after ten accumulated minutes',()=>{
 let remainder=0,xp=0;
 for(let i=0;i<5;i++){const a=presenceAward(remainder,120,1);remainder=a.remainder;xp+=a.xp;if(i<4)assert.equal(xp,0);}
 assert.equal(xp,1);assert.equal(remainder,0);
 assert.deepEqual(presenceAward(590,120,2),{xp:2,remainder:110});
});
