import {test} from 'node:test';
import assert from 'node:assert/strict';
import {startSeasonalScene} from '../client/src/lib/seasonalCanvas';
import {seasonalThemes} from '../client/src/lib/seasonalTheme';

function simulation(theme:typeof seasonalThemes.winter,run:(state:any)=>void){
 const names=['window','document','ResizeObserver','requestAnimationFrame','cancelAnimationFrame'];
 const originals=new Map(names.map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]));
 const random=Math.random;Math.random=()=>.47;
 const handlers=new Map(),frames=new Map<number,Function>();let index=0,clock=0,clears=0,disconnected=false;
 const jokes:string[]=[],sweepStates:boolean[]=[];let floorBottom=0;
 const context=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:()=>({width:140}),lineTo:(x:number,y:number)=>{if(x===600&&y>700)floorBottom=y;},fillText:(text:string)=>jokes.push(text),clearRect:()=>clears++} as any,{get(target,key){return target[key]??(()=>{});},set(target,key,value){target[key]=value;return true;}});
 const listen=(name:string,handler:Function)=>handlers.set(name,handler),remove=(name:string)=>handlers.delete(name);
 const doc={hidden:false,body:{},documentElement:{addEventListener:listen,removeEventListener:remove},querySelectorAll:()=>[]};
 const globals={window:{innerWidth:600,innerHeight:800,devicePixelRatio:2,addEventListener:listen,removeEventListener:remove},document:doc,ResizeObserver:class{observe(){}disconnect(){disconnected=true;}},requestAnimationFrame:(fn:Function)=>{frames.set(++index,fn);return index;},cancelAnimationFrame:(id:number)=>frames.delete(id)};
 for(const [key,value] of Object.entries(globals))Object.defineProperty(globalThis,key,{configurable:true,writable:true,value});
 const canvases=Array.from({length:3},()=>({style:{},getContext:()=>context})) as unknown as HTMLCanvasElement[];
 const {stop,sweep}=startSeasonalScene(canvases,theme,running=>sweepStates.push(running));
 const tick=(seconds:number)=>{for(let n=0;n<seconds*20;n++){clock+=50;const pending=[...frames.values()];frames.clear();for(const fn of pending)fn(clock);}};
 try{run({tick,jokes,doc,canvases,handlers,frames,stop,sweep,sweepStates,get floorBottom(){return floorBottom;},get clears(){return clears;},get disconnected(){return disconnected;}});}
 finally{stop();Math.random=random;for(const key of names){const original=originals.get(key);if(original)Object.defineProperty(globalThis,key,original);else delete (globalThis as any)[key];}}
}
test('canvas pauses hidden rendering and disposes listeners and animation frames',()=>simulation(seasonalThemes.winter,s=>{
 s.tick(1);const rendered=s.clears;s.doc.hidden=true;s.tick(3);assert.equal(s.clears,rendered);
 s.doc.hidden=false;s.tick(1);assert.ok(s.clears>rendered);
 assert.equal(s.canvases[0].width,480);assert.equal(s.canvases[1].width,900);assert.equal(s.canvases[2].width,600);
 s.stop();assert.equal(s.frames.size,0);assert.equal(s.handlers.size,0);assert.ok(s.disconnected);
}));
test('cleaner appears occasionally only after snow has accumulated',()=>simulation(seasonalThemes.winter,s=>{
 s.tick(100);assert.equal(s.jokes.length,0);s.tick(80);assert.ok(s.jokes.includes('Qui a laissé la fenêtre ouverte ?'));
}));
test('autumn leaves never trigger the floor cleaner',()=>simulation(seasonalThemes.autumn,s=>{
 s.tick(300);assert.equal(s.jokes.length,0);
}));

test('snow reaches the viewport bottom and manual cleaning starts immediately without duplicate runs',()=>simulation(seasonalThemes.winter,s=>{
 s.tick(.1);assert.equal(s.floorBottom,802);
 assert.equal(s.sweep(),true);assert.deepEqual(s.sweepStates,[true]);assert.equal(s.sweep(),false);
 s.tick(17);assert.deepEqual(s.sweepStates,[true,false]);
 assert.equal(s.sweep(),true);s.stop();assert.equal(s.sweep(),false);
}));
test('manual cleaning stays unavailable for leaves',()=>simulation(seasonalThemes.autumn,s=>{
 assert.equal(s.sweep(),false);assert.deepEqual(s.sweepStates,[]);
}));
