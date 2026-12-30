import {test,after} from 'node:test';
import assert from 'node:assert/strict';
process.env.DATABASE_URL='postgresql://test:test@127.0.0.1:1/not_used';
const {pool}=await import('../server/db');
const {finalizeWeeklyReport,registerRewardCron}=await import('../server/rewards');
const originalConnect=pool.connect;
after(async()=>{pool.connect=originalConnect;await pool.end();});
function fixture(report:any,fail=false){
 const calls:string[]=[];let released=false;
 (pool as any).connect=async()=>({query:async(sql:string)=>{calls.push(sql);if(sql.startsWith('SELECT *,week_start'))return {rows:report?[report]:[]};if(fail&&sql.startsWith('INSERT INTO sb_weekly_draws'))throw Error('write failed');if(sql.startsWith('SELECT prize_id'))return {rows:[{prize_id:'cafe',prize_label:'Un café'}]};if(sql.startsWith('UPDATE sb_weekly_reports'))report.processed_at='done';return {rows:[]};},release:()=>{released=true;}});
 return {calls,released:()=>released};
}
const closed={id:1,user_id:'model',week:'2026-12-21',status:'approved',tokens:10000};
test('closed approved report draws once and repeated processing makes no further writes',async()=>{const f=fixture({...closed});assert.equal(await finalizeWeeklyReport(1,new Date('2026-12-30')),true);const count=f.calls.filter(s=>s.startsWith('INSERT')).length;assert.equal(count,4);assert.equal(await finalizeWeeklyReport(1,new Date('2026-12-30')),false);assert.equal(f.calls.filter(s=>s.startsWith('INSERT')).length,count);assert.ok(f.released());});
test('in-progress, unapproved and missing reports never draw',async()=>{for(const r of [{...closed,week:'2026-12-28'},{...closed,status:'submitted'},null]){const f=fixture(r);assert.equal(await finalizeWeeklyReport(1,new Date('2026-12-30')),false);assert.ok(!f.calls.some(s=>s.startsWith('INSERT')));}});
test('below threshold is processed without a draw or reward',async()=>{const f=fixture({...closed,tokens:1999});assert.equal(await finalizeWeeklyReport(1,new Date('2026-12-30')),true);assert.ok(!f.calls.some(s=>s.startsWith('INSERT')));assert.ok(f.calls.includes('COMMIT'));});
test('database failure rolls back the full reward operation',async()=>{const f=fixture({...closed},true);await assert.rejects(()=>finalizeWeeklyReport(1,new Date('2026-12-30')));assert.ok(f.calls.includes('ROLLBACK'));assert.ok(!f.calls.includes('COMMIT'));assert.ok(f.released());});
test('scheduled endpoint rejects missing or invalid credentials',async()=>{let handler:any;registerRewardCron({get:(_path:any,fn:any)=>handler=fn} as any);for(const secret of [undefined,'test-only']){if(secret)process.env.CRON_SECRET=secret;else delete process.env.CRON_SECRET;let code=200;const res:any={set:()=>{},status:(n:number)=>{code=n;return res;},json:()=>{}};await handler({headers:{authorization:'Bearer wrong'}},res);assert.equal(code,401);}delete process.env.CRON_SECRET;});
