import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readCalendar,googleFeedUrls,validRange} from '../server/calendarFeed';
import {eventPlatforms,openPlatforms} from '../client/src/lib/calendarPlatforms';
const wrap=(body:string)=>`BEGIN:VCALENDAR\nVERSION:2.0\n${body}\nEND:VCALENDAR`;
const event=(body:string)=>`BEGIN:VEVENT\nUID:test\nDTSTAMP:20260101T000000Z\n${body}\nEND:VEVENT`;
test('Google source is a fixed host and date range is bounded',()=>{
 assert.deepEqual(googleFeedUrls('https://calendar.google.com/calendar/embed?src=test%40example.com'),['https://calendar.google.com/calendar/ical/test%40example.com/public/basic.ics']);
 for(const source of ['http://calendar.google.com/calendar/embed?src=a@b','https://evil.example/calendar/embed?src=a@b','https://calendar.google.com/other?src=a@b'])assert.throws(()=>googleFeedUrls(source));
 assert.ok(validRange('2027-01-01','2027-01-08'));
 assert.equal(validRange('2027-02-30','2027-03-08'),false);
 assert.equal(validRange('2027-01-01','2028-01-01'),false);
});
test('overnight live is split at Paris midnight, with both platforms',async()=>{
 const events=await readCalendar(wrap(event('DTSTART;TZID=Europe/Paris:20270102T210000\nDTEND;TZID=Europe/Paris:20270103T010000\nSUMMARY:Live Stripchat + BongaCams')),'2027-01-02','2027-01-04');
 assert.deepEqual(events.map(e=>[e.day,e.start,e.end]),[['2027-01-02',21,24],['2027-01-03',0,1]]);
 assert.deepEqual(eventPlatforms(events[0]),['stripchat','bongacams']);
});
test('all-day vacation uses exclusive end and survives DST',async()=>{
 const events=await readCalendar(wrap(event('DTSTART;VALUE=DATE:20270327\nDTEND;VALUE=DATE:20270330\nSUMMARY:Vacances')),'2027-03-26','2027-03-31');
 assert.deepEqual(events.map(e=>[e.day,e.allDay,e.kind]),[['2027-03-27',true,'rest'],['2027-03-28',true,'rest'],['2027-03-29',true,'rest']]);
});
test('recurrences keep Paris times, exclusions and overrides',async()=>{
 const body=event('DTSTART;TZID=Europe/Paris:20270326T200000\nDTEND;TZID=Europe/Paris:20270326T220000\nRRULE:FREQ=DAILY;COUNT=4\nEXDATE;TZID=Europe/Paris:20270327T200000\nSUMMARY:Live Stripchat')+'\n'+event('RECURRENCE-ID;TZID=Europe/Paris:20270328T200000\nDTSTART;TZID=Europe/Paris:20270328T210000\nDTEND;TZID=Europe/Paris:20270328T230000\nSUMMARY:Live déplacé');
 const events=await readCalendar(wrap(body),'2027-03-26','2027-03-30');
 assert.deepEqual(events.map(e=>[e.day,e.start]),[['2027-03-26',20],['2027-03-28',21],['2027-03-29',20]]);
});
test('cancelled events disappear and reloads reflect edits and deletions',async()=>{
 const original=event('DTSTART:20270101T190000Z\nDTEND:20270101T210000Z\nSUMMARY:Live');
 assert.equal((await readCalendar(wrap(original),'2027-01-01','2027-01-02')).length,1);
 assert.equal((await readCalendar(wrap(original.replace('SUMMARY:Live','SUMMARY:Live\nSTATUS:CANCELLED')),'2027-01-01','2027-01-02')).length,0);
 assert.equal((await readCalendar(wrap(''),'2027-01-01','2027-01-02')).length,0);
});
test('platforms open once per click, blocked tabs have fallback, rest opens nothing',()=>{
 const ids=eventPlatforms({title:'Live Stripchat + BongaCams',kind:'live',platforms:['stripchat']});
 let count=0;const urls:string[]=[];
 const blocked=openPlatforms(ids,(()=>++count===1?{opener:null,location:{replace:(url:string)=>urls.push(url)}}:null) as typeof window.open);
 assert.deepEqual(blocked,['bongacams']);assert.equal(urls.length,1);
 assert.deepEqual(eventPlatforms({title:'Repos Stripchat',kind:'rest',platforms:['stripchat']}),[]);
});
