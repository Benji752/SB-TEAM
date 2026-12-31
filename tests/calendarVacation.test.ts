import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nextCalendarVacation} from '../server/calendarVacation';
const event=(id:string,body:string)=>`BEGIN:VEVENT\nUID:${id}\nDTSTAMP:20260101T000000Z\n${body}\nEND:VEVENT`;
const feed=(...events:string[])=>`BEGIN:VCALENDAR\nVERSION:2.0\n${events.join('\n')}\nEND:VCALENDAR`;
const leave=(id:string,from:string,to:string,title='Vacances')=>event(id,`DTSTART;VALUE=DATE:${from}\nDTEND;VALUE=DATE:${to}\nSUMMARY:${title}`);
test('finds real leave beyond the visible week, excluding weekly rest and cancelled leave',async()=>{
 const result=await nextCalendarVacation([feed(leave('rest','20270102','20270103','Repos'),leave('cancelled','20270110','20270115','Vacances\nSTATUS:CANCELLED'),leave('summer','20270701','20270715','Congés été'))],new Date('2027-01-01T10:00:00Z'));
 assert.equal(result?.start,'2027-07-01');assert.equal(result.end,'2027-07-14');assert.equal(result.durationDays,14);assert.equal(result.daysUntil,181);assert.equal(result.ongoing,false);
});
test('ongoing leave preserves its original dates and counts calendar days across DST',async()=>{
 const result=await nextCalendarVacation([feed(leave('spring','20270326','20270330'))],new Date('2027-03-28T12:00:00Z'));
 assert.equal(result?.start,'2027-03-26');assert.equal(result.end,'2027-03-29');assert.equal(result.ongoing,true);assert.equal(result.durationDays,4);assert.equal(result.remainingDays,2);assert.equal(result.daysUntil,0);
});
test('adjacent vacation entries and duplicates across calendars form one period',async()=>{
 const a=leave('a','20270201','20270203'),b=leave('b','20270203','20270206','Congé');
 const result=await nextCalendarVacation([feed(a,b),feed(a,leave('later','20270301','20270305'))],new Date('2027-01-31T12:00:00Z'));
 assert.equal(result?.daysUntil,1);assert.equal(result.durationDays,5);assert.equal(result.end,'2027-02-05');
});
test('recurring leave respects excluded and moved instances',async()=>{
 const base=event('a','DTSTART;VALUE=DATE:20270104\nDTEND;VALUE=DATE:20270105\nRRULE:FREQ=WEEKLY;COUNT=3\nEXDATE;VALUE=DATE:20270111\nSUMMARY:Congé');
 const override=event('a','RECURRENCE-ID;VALUE=DATE:20270118\nDTSTART;VALUE=DATE:20270120\nDTEND;VALUE=DATE:20270121\nSUMMARY:Congé déplacé');
 const result=await nextCalendarVacation([feed(base,override)],new Date('2027-01-05T12:00:00Z'));
 assert.equal(result?.start,'2027-01-20');
});
test('no invented dates when absent, deleted, expired, or beyond a year',async()=>{
 assert.equal(await nextCalendarVacation([feed()],new Date('2027-01-01T10:00:00Z')),null);
 assert.equal(await nextCalendarVacation([feed(leave('past','20261220','20261231'),leave('later','20290101','20290105'))],new Date('2027-01-01T10:00:00Z')),null);
});
test('Paris midnight drives the countdown; timed leave has not begun early',async()=>{
 const result=await nextCalendarVacation([feed(leave('newyear','20270102','20270105'))],new Date('2026-12-31T23:30:00Z'));
 assert.equal(result?.daysUntil,1);
 const timed=await nextCalendarVacation([feed(event('timed','DTSTART:20270101T180000Z\nDTEND:20270101T200000Z\nSUMMARY:Congé'))],new Date('2027-01-01T09:00:00Z'));
 assert.equal(timed?.daysUntil,0);assert.equal(timed.ongoing,false);
});
