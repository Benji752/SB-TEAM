import {test} from 'node:test';
import assert from 'node:assert/strict';
import {seasonalTheme} from '../client/src/lib/seasonalTheme';
const id=(date:string)=>seasonalTheme(new Date(date)).id;
test('holiday priority and Paris year boundary',()=>{
 assert.equal(id('2026-12-30T12:00:00Z'),'christmas');
 assert.equal(id('2026-12-30T23:00:00Z'),'newyear');
 assert.equal(id('2027-01-03T22:59:59Z'),'newyear');
 assert.equal(id('2027-01-03T23:00:00Z'),'winter');
 assert.equal(id('2027-02-14T12:00:00Z'),'valentine');
 assert.equal(id('2027-02-16T12:00:00Z'),'winter');
});
test('movable Easter window follows the year, including DST',()=>{
 for(const day of ['2026-04-03','2026-04-06','2027-03-26','2027-03-29','2028-04-16'])assert.equal(id(day+'T12:00:00Z'),'easter');
 assert.equal(id('2027-03-30T12:00:00Z'),'spring');
});
test('seasonal fallbacks and summer/autumn holidays',()=>{
 for(const [date,expected] of [['2027-04-20','spring'],['2027-06-21','music'],['2027-07-14','national'],['2027-08-20','summer'],['2027-10-31','halloween'],['2027-11-02','autumn']])assert.equal(id(date+'T12:00:00Z'),expected);
});

test('French movable celebrations and Pentecost collision',()=>{
 for(const [date,expected] of [['2027-02-09','carnival'],['2027-03-07','grandmothers'],['2027-05-30','mothers'],['2027-06-20','fathers'],['2023-05-28','pentecost'],['2023-06-04','mothers'],['2027-05-06','ascension']])assert.equal(id(date+'T12:00:00Z'),expected,date);
});
test('Halloween stops before All Saints and commemorations stay distinct',()=>{
 assert.equal(id('2027-11-01T12:00:00Z'),'allsaints');
 assert.equal(id('2027-11-11T12:00:00Z'),'remembrance');
 assert.equal(id('2027-12-06T12:00:00Z'),'nicholas');
 assert.equal(id('2027-01-06T12:00:00Z'),'epiphany');
});
