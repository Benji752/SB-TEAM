import {test,after} from 'node:test';
import assert from 'node:assert/strict';
process.env.DATABASE_URL='postgresql://test:test@127.0.0.1:1/not_used';
process.env.VITE_SUPABASE_URL='https://auth.example.invalid';
process.env.VITE_SUPABASE_ANON_KEY='test-public-key';
const {setupAuth}=await import('../server/auth');
const {db,pool}=await import('../server/db');
let middleware:any;
setupAuth({use:(_path:any,fn:any)=>{middleware=fn;},get:()=>{},post:()=>{}} as any);
const originalSelect=db.select;
const originalFetch=globalThis.fetch;
after(async()=>{db.select=originalSelect;globalThis.fetch=originalFetch;await pool.end();});
async function request(options:any={}){
 const profile=options.profile||{id:'trusted-uuid',userId:2,username:'Laura',role:'model'};
 (db as any).select=()=>({from:()=>({where:async()=>[profile]})});
 let fetches=0;
 globalThis.fetch=(async()=>{fetches++;if(options.offline)throw new Error('offline');return new Response(JSON.stringify({id:'trusted-uuid',email:'test@example.invalid'}),{status:options.authStatus||200});}) as any;
 const req:any={headers:options.noToken?{}:{authorization:'Bearer test-token'},path:options.path||'/user',method:options.method||'GET',body:options.body||{}};
 const res:any={statusCode:200,body:null,set:()=>res,status:(n:number)=>{res.statusCode=n;return res;},json:(body:any)=>{res.body=body;return res;}};
 let passed=false;await middleware(req,res,()=>{passed=true;});return {req,res,passed,fetches};
}
test('unauthenticated requests are rejected before reaching an API handler',async()=>{const r=await request({noToken:true});assert.equal(r.res.statusCode,401);assert.equal(r.passed,false);assert.equal(r.fetches,0);});
test('expired credentials never fall back to a mock user',async()=>{const r=await request({authStatus:401});assert.equal(r.res.statusCode,401);assert.equal(r.passed,false);});
test('provider outages return a visible service error',async()=>{const r=await request({offline:true});assert.equal(r.res.statusCode,503);assert.equal(r.passed,false);});
test('identity and role come from the verified profile',async()=>{const r=await request();assert.equal(r.passed,true);assert.equal(r.req.user.id,'trusted-uuid');assert.equal(r.req.user.numericId,2);assert.equal(r.req.user.role,'model');});
test('a model cannot reset the season or validate another lead',async()=>{for(const path of ['/dev/reset-season','/gamification/reset','/gamification/leads/1/validate']){const r=await request({method:'PATCH',path});assert.equal(r.res.statusCode,403);assert.equal(r.passed,false);}});
test('a caller cannot claim another account for activity',async()=>{const r=await request({method:'POST',path:'/gamification/heartbeat',body:{userId:1}});assert.equal(r.res.statusCode,403);assert.equal(r.passed,false);});
