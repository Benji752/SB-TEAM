import type {SeasonalTheme} from './seasonalTheme';

type Particle={x:number;y:number;z:number;size:number;phase:number;angle:number;spin:number;color:string;variant:number;vx:number;vy:number};
type Rim={element:HTMLElement;x:number;y:number;width:number;heights:number[];lastDrop:number};
type Crumb={x:number;y:number;vx:number;vy:number;size:number;age:number};
const TAU=Math.PI*2;
function petal(ctx:CanvasRenderingContext2D){
 ctx.moveTo(0,-1);ctx.bezierCurveTo(.8,-.9,1.1,.1,.35,.9);ctx.bezierCurveTo(.08,1.18,-.1,.65,-.22,.58);ctx.bezierCurveTo(-1.1,.2,-.55,-.8,0,-1);
}
function heart(ctx:CanvasRenderingContext2D){
 ctx.moveTo(0,.95);ctx.bezierCurveTo(-.3,.65,-1,.1,-.93,-.42);ctx.bezierCurveTo(-.86,-1,-.2,-1.05,0,-.52);ctx.bezierCurveTo(.23,-1.05,.9,-1,.96,-.42);ctx.bezierCurveTo(1,.1,.3,.65,0,.95);ctx.closePath();
}
function leaf(ctx:CanvasRenderingContext2D,variant:number){
 if(variant%3===0){
  ctx.moveTo(0,-1);ctx.lineTo(.22,-.52);ctx.lineTo(.48,-.72);ctx.lineTo(.44,-.2);ctx.lineTo(.92,-.38);ctx.lineTo(.7,.12);ctx.lineTo(.86,.25);ctx.lineTo(.28,.65);ctx.lineTo(.1,1);ctx.lineTo(-.15,.62);ctx.lineTo(-.8,.4);ctx.lineTo(-.65,.17);ctx.lineTo(-.92,-.25);ctx.lineTo(-.35,-.18);ctx.lineTo(-.42,-.68);ctx.lineTo(-.2,-.52);ctx.closePath();
 }else{ctx.moveTo(0,-1.2);ctx.bezierCurveTo(.92,-.55,.88,.4,0,1.1);ctx.bezierCurveTo(-.74,.5,-.82,-.63,0,-1.2);}
}
function drawLeaf(ctx:CanvasRenderingContext2D,p:Particle,time:number){
 const tilt=Math.cos(time*(.8+p.z*.5)+p.phase);
 ctx.rotate(p.angle+Math.sin(time*.7+p.phase)*.4);ctx.scale(p.size, p.size);ctx.scale(.35+Math.abs(tilt)*.65,1);
 const grad=ctx.createLinearGradient(-1,-1,1,1);grad.addColorStop(0,p.color);grad.addColorStop(.5,p.color);grad.addColorStop(1,'#482b24');
 ctx.fillStyle=grad;ctx.beginPath();leaf(ctx,p.variant);ctx.fill();
 ctx.strokeStyle='#edcd9944';ctx.lineWidth=.035;ctx.beginPath();ctx.moveTo(0,-.85);ctx.quadraticCurveTo(-.1,0,.1,1.35);
 for(let j=0;j<3;j++){const y=-.4+j*.35;ctx.moveTo(0,y+.2);ctx.lineTo(.4,y-.1);ctx.moveTo(0,y+.2);ctx.lineTo(-.4,y-.1);}ctx.stroke();
}
function pumpkin(ctx:CanvasRenderingContext2D,x:number,y:number,size:number,t:number){
 ctx.save();ctx.translate(x,y);ctx.scale(size,size);
 const halo=ctx.createRadialGradient(0,-.25,.1,0,0,1.9);halo.addColorStop(0,'#e58d422b');halo.addColorStop(1,'#e58d4200');ctx.fillStyle=halo;ctx.fillRect(-2,-2,4,4);
 const shadow=ctx.createRadialGradient(0,.63,0,0,.63,1.25);shadow.addColorStop(0,'#00000090');shadow.addColorStop(1,'#00000000');ctx.save();ctx.scale(1,.35);ctx.fillStyle=shadow;ctx.fillRect(-1.5,0,3,4);ctx.restore();
 for(const [offset,width] of [[-.5,.45],[.5,.45],[-.25,.44],[.25,.44],[0,.38]]){
  const g=ctx.createLinearGradient(offset-width,-.5,offset+width,.5);g.addColorStop(0,'#492b23');g.addColorStop(.38,'#b36832');g.addColorStop(.65,'#cd8846');g.addColorStop(1,'#543023');
  ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(offset,0,width,.75-Math.abs(offset)*.12,0,0,TAU);ctx.fill();
 }
 ctx.strokeStyle='#75704a';ctx.lineWidth=.13;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,-.64);ctx.bezierCurveTo(-.04,-.83,.08,-.92,.17,-.96);ctx.stroke();
 // Small carved openings, lit from within; no cartoon face.
 ctx.fillStyle=`rgba(255,195,102,${.54+.12*Math.sin(t*1.6)+.04*Math.sin(t*4.1)})`;
 for(const x of [-.26,0,.26]){ctx.beginPath();ctx.ellipse(x,.06,.035,.23,0,0,TAU);ctx.fill();}
 ctx.restore();
}

export type SeasonalScene={stop:()=>void;sweep:()=>boolean};

/** A bounded canvas scene: shared wind, depth, irregular silhouettes and real snow deposits. */
export function startSeasonalScene(canvases:HTMLCanvasElement[],theme:SeasonalTheme,onSweepChange:(running:boolean)=>void=()=>{}):SeasonalScene{
 const contexts=canvases.map(canvas=>canvas.getContext('2d',{alpha:true}));
 if(contexts.length!==3||contexts.some(context=>!context))return {stop:()=>{},sweep:()=>false};
 const layers=contexts as CanvasRenderingContext2D[];
 let ctx=layers[1];
 let width=0,height=0,frame=0,last=0,elapsed=0,disposed=false;
 let particles:Particle[]=[],rims:Rim[]=[],crumbs:Crumb[]=[],settled:Particle[]=[];
 const floorSnow=Array(64).fill(0) as number[];
 const pointer={x:-1000,y:-1000,targetX:-1000,targetY:-1000,vx:0,vy:0,last:0,active:false};
 let nextSweep=110+Math.random()*40,sweepStart=-1,sweepX=-60;
 const ground=()=>height;
 const collect=['snow','petal','confetti'].includes(theme.motif);
 const sweep=()=>{
  if(disposed||!collect||sweepStart>=0)return false;
  sweepStart=elapsed;sweepX=-60;onSweepChange(true);return true;
 };
 const onPointer=(event:PointerEvent)=>{
  if(event.pointerType==='touch')return;
  const now=performance.now(),dt=Math.max(16,now-pointer.last);
  if(pointer.active){pointer.vx=Math.max(-120,Math.min(120,(event.clientX-pointer.targetX)*1000/dt));pointer.vy=Math.max(-120,Math.min(120,(event.clientY-pointer.targetY)*1000/dt));}
  else{pointer.x=event.clientX;pointer.y=event.clientY;}
  pointer.targetX=event.clientX;pointer.targetY=event.clientY;pointer.last=now;pointer.active=true;
 };
 const leave=()=>{pointer.active=false;pointer.vx=0;pointer.vy=0;};
 const snow=theme.motif==='snow';
 const resize=()=>{
  width=window.innerWidth;height=window.innerHeight;
  canvases.forEach((canvas,i)=>{const ratio=Math.min(window.devicePixelRatio||1,[.8,1.5,1][i]);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);canvas.style.width=width+'px';canvas.style.height=height+'px';layers[i].setTransform(ratio,0,0,ratio,0,0);});
  const count=snow?(width<768?85:150):theme.motif==='leaf'?(width<768?18:32):theme.motif==='petal'?(width<768?20:34):48;
  particles=Array.from({length:count},(_,i)=>({x:Math.random()*width,y:Math.random()*height,z:.2+Math.random()*.8,size:1,phase:Math.random()*TAU,angle:Math.random()*TAU,spin:(Math.random()-.5)*.8,color:theme.colors[i%theme.colors.length],variant:i,vx:0,vy:0}));
  for(const p of particles)p.size=snow?.7+p.z*2.2:theme.motif==='leaf'?6+p.z*10:theme.motif==='petal'?4+p.z*7:1+p.z*2.2;
  settled=[];floorSnow.fill(0);measure();
 };
 let measureFrame=0;
 function measure(){
  const old=new Map(rims.map(r=>[r.element,r]));
  rims=Array.from(document.querySelectorAll<HTMLElement>('.home-goal,.next-reward-note,.agenda-editorial,.message-reminder,.weekly-feature-main,.result-panel')).slice(0,12).map(element=>{
   const rect=element.getBoundingClientRect(),prior=old.get(element);
   return {element,x:rect.left+14,y:rect.top,width:Math.max(1,rect.width-28),heights:prior?.heights||Array(36).fill(0),lastDrop:prior?.lastDrop||0};
  });
 }
 function scheduleMeasure(){if(!measureFrame)measureFrame=requestAnimationFrame(()=>{measureFrame=0;measure();});}
 function deposits(p:Particle,previousY:number){
  for(const rim of rims){
   if(rim.y<0||rim.y>height||previousY>=rim.y||p.y<rim.y||p.x<rim.x||p.x>rim.x+rim.width)continue;
   const bin=Math.min(35,Math.floor((p.x-rim.x)/rim.width*36));
   for(let j=Math.max(0,bin-2);j<=Math.min(35,bin+2);j++)rim.heights[j]=Math.min(12,rim.heights[j]+(.12+p.z*.12)*(1-Math.abs(bin-j)*.24));
   if(Math.random()<.25){p.y=-10;p.x=Math.random()*width;break;}
  }
 }
 function drawDeposits(){
  for(const rim of rims){
   if(rim.y<0||rim.y>height)continue;
   const max=Math.max(...rim.heights);if(max<.08)continue;
   if(elapsed-rim.lastDrop>240&&max>7){
    const index=rim.heights.indexOf(max);
    for(let i=Math.max(0,index-2);i<=Math.min(35,index+2);i++){
     for(let j=0;j<3;j++)crumbs.push({x:rim.x+i/35*rim.width+Math.random()*8,y:rim.y-rim.heights[i]/2,vx:Math.random()*12-6,vy:0,size:1+Math.random()*2,age:0});
     rim.heights[i]*=.35;
    }rim.lastDrop=elapsed+Math.random()*80;
   }
   const grad=ctx.createLinearGradient(0,rim.y-12,0,rim.y+2);grad.addColorStop(0,'#ffffffed');grad.addColorStop(.75,'#e5edf3d9');grad.addColorStop(1,'#b4c6d28c');ctx.fillStyle=grad;
   ctx.beginPath();ctx.moveTo(rim.x,rim.y+.5);
   for(let i=0;i<36;i++){const x=rim.x+i/35*rim.width,h=rim.heights[i]*Math.min(1,i/2,(35-i)/2);const nx=rim.x+(i+.5)/35*rim.width;ctx.quadraticCurveTo(x,rim.y-h,nx,rim.y-(h+(rim.heights[i+1]||0))/2);}
   ctx.lineTo(rim.x+rim.width,rim.y+.5);ctx.closePath();ctx.fill();
  }
 }
 function ambience(){
  const glow=(x:number,y:number,r:number,color:string)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+'17');g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);};
  glow(width+(pointer.active?(pointer.x-width/2)*.025:0), height*.35,Math.min(width*.6,500),theme.colors[0]);
  glow(pointer.active?(pointer.x-width/2)*.02:0,height*.85,Math.min(width*.5,400),theme.colors[1]);
  if(theme.id==='halloween'){
   const floor=height-(width<768?112:45);
   pumpkin(ctx,width<768?34:49,floor,width<768?28:40,elapsed);
   if(width>=768)pumpkin(ctx,width-48,floor+3,29,elapsed+2);
   // Slow drifting haze at the very bottom of the composition.
   const fog=ctx.createLinearGradient(0,height-160,0,height);fog.addColorStop(0,'#a4a0b500');fog.addColorStop(1,'#a4a0b511');ctx.fillStyle=fog;ctx.fillRect(0,height-160,width,160);
  }
  if(theme.motif==='ribbon'){
   for(let i=0;i<3;i++){ctx.strokeStyle=theme.colors[i%theme.colors.length]+'24';ctx.lineWidth=1+i*.7;ctx.beginPath();ctx.moveTo(-20,height*.75+i*20);ctx.bezierCurveTo(width*.3,height*.65+Math.sin(elapsed*.25+i)*24,width*.7,height*.94-Math.cos(elapsed*.2+i)*34,width+20,height*.7);ctx.stroke();}
  }
 }
 function drawFloor(dt:number){
  if(!collect)return;
  const floor=ground();
  if(sweepStart<0&&elapsed>nextSweep&&(settled.length>=10||floorSnow.reduce((a,b)=>a+b,0)>12)){sweep();}
  if(sweepStart>=0){
   sweepX=-60+(elapsed-sweepStart)/16*(width+120);
   settled=settled.filter(p=>Math.abs(p.x-sweepX)>28);
   for(let i=0;i<64;i++)if(Math.abs(i/63*width-sweepX)<32)floorSnow[i]*=Math.exp(-dt*12);
  }
  if(snow){
   ctx.fillStyle='#dbe6efc9';ctx.beginPath();ctx.moveTo(0,floor+2);
   for(let i=0;i<64;i++){const x=i/63*width;ctx.lineTo(x,floor-floorSnow[i]);}
   ctx.lineTo(width,floor+2);ctx.closePath();ctx.fill();
  }else for(const p of settled){
   ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=.55;
   if(theme.motif==='leaf')drawLeaf(ctx,p,0);
   else if(theme.motif==='petal'){ctx.rotate(p.angle);ctx.scale(p.size,p.size*.55);ctx.fillStyle=p.color;ctx.beginPath();if(theme.id==='valentine'&&p.variant%3===0)heart(ctx);else petal(ctx);ctx.fill();}
   else{ctx.rotate(p.angle);ctx.fillStyle=p.color;ctx.fillRect(-2,-1,4,2);}
   ctx.restore();
  }
  if(sweepStart<0)return;
  ctx.save();ctx.translate(sweepX,floor-7);
  // Low-profile brushed-metal cleaner, with the studio's pink light.
  ctx.fillStyle='#00000044';ctx.beginPath();ctx.ellipse(0,9,24,5,0,0,TAU);ctx.fill();
  const body=ctx.createLinearGradient(0,-12,0,9);body.addColorStop(0,'#727078');body.addColorStop(.4,'#34313b');body.addColorStop(1,'#18161e');ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(0,0,21,10,0,0,TAU);ctx.fill();
  ctx.strokeStyle='#e6d9e33b';ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(0,-1,18,7,0,Math.PI,TAU);ctx.stroke();
  ctx.fillStyle='#f43683';ctx.fillRect(6,-2,7,1.5);
  if(snow){const blade=ctx.createLinearGradient(21,-10,28,8);blade.addColorStop(0,'#c7cbd0');blade.addColorStop(1,'#737982');ctx.fillStyle=blade;ctx.beginPath();ctx.moveTo(22,-10);ctx.lineTo(27,-7);ctx.lineTo(27,8);ctx.lineTo(22,10);ctx.closePath();ctx.fill();}
  ctx.strokeStyle='#9b8b9b';ctx.lineWidth=.7;
  for(let i=0;i<3;i++){const a=elapsed*10+i*TAU/3;ctx.beginPath();ctx.moveTo(17,5);ctx.lineTo(17+Math.cos(a)*8,5+Math.sin(a)*3);ctx.stroke();}
  if(elapsed-sweepStart>2&&elapsed-sweepStart<6){
   const joke=snow?'Qui a laissé la fenêtre ouverte ?':theme.motif==='leaf'?'L’automne a encore débordé.':theme.motif==='petal'?'Un peu trop de romantisme.':'Belle fête. Je range.';
   ctx.font='10px "DM Sans", sans-serif';const w=ctx.measureText(joke).width+18;
   const x=Math.max(-sweepX+8,Math.min(-w/2,width-sweepX-w-8));
   ctx.fillStyle='#211c28ed';ctx.beginPath();ctx.roundRect(x,-41,w,23,7);ctx.fill();ctx.fillStyle='#dfd0dc';ctx.fillText(joke,x+9,-26);
  }
  ctx.restore();
  if(sweepX>width+55){sweepStart=-1;nextSweep=elapsed+150+Math.random()*90;onSweepChange(false);}
 }
 function render(timestamp:number){
  if(disposed)return;
  frame=requestAnimationFrame(render);
  if(document.hidden){last=timestamp;return;}
  if(timestamp-last<1000/30)return;
  const dt=Math.min((timestamp-last)/1000,.065);last=timestamp;elapsed+=dt;
  for(const layer of layers)layer.clearRect(0,0,width,height);
  pointer.x+=(pointer.targetX-pointer.x)*Math.min(1,dt*7);pointer.y+=(pointer.targetY-pointer.y)*Math.min(1,dt*7);pointer.vx*=Math.exp(-dt*3);pointer.vy*=Math.exp(-dt*3);
  ctx=layers[0];ambience();
  const wind=Math.sin(elapsed*.17)*9+Math.sin(elapsed*.43)*4;
  for(const p of particles){
   const oldY=p.y;
   if(pointer.active){
    const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy),radius=100+p.z*70;
    if(d<radius&&d>1){const force=(1-d/radius)*(25+p.z*45);p.vx+=(dx/d*force+pointer.vx*.12)*dt;p.vy+=(dy/d*force+pointer.vy*.08)*dt;p.angle+=dt*(dx>0?1:-1)*force*.012;}
   }
   p.vx*=Math.exp(-dt*1.6);p.vy*=Math.exp(-dt*1.6);p.x+=p.vx*dt;p.y+=p.vy*dt;
   const airborne=theme.motif==='light'||theme.motif==='ember'||theme.motif==='ribbon';
   p.y+=dt*(airborne?-(4+p.z*8):snow?14+p.z*25:12+p.z*18);
   p.x+=dt*(wind*(.3+p.z)+Math.sin(elapsed*(.4+p.z*.3)+p.phase)*(snow?5:13));p.angle+=dt*p.spin;
   if(collect&&p.y>=ground()&&oldY<ground()){
    if(snow){const bin=Math.max(0,Math.min(63,Math.floor(p.x/width*64)));for(let j=Math.max(0,bin-1);j<=Math.min(63,bin+1);j++)floorSnow[j]=Math.min(13,floorSnow[j]+.3);}
    else{if(settled.length>=44)settled.shift();settled.push({...p,y:ground()-2-Math.random()*7,angle:p.angle,z:.65});}
    p.y=-25;p.x=Math.random()*width;
   }
   if(p.y>height+30){p.y=-30;p.x=Math.random()*width;}if(p.y< -40){p.y=height+20;p.x=Math.random()*width;}if(p.x< -40)p.x=width+20;if(p.x>width+40)p.x=-20;
   if(snow)deposits(p,oldY);
   const edge=Math.min(1,Math.min(p.y+30,height+30-p.y)/60);
   const center=p.x>width*.22&&p.x<width*.8?.6:1;
   ctx=layers[p.z<.38?0:p.z>.87?2:1];
   ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=(.2+p.z*.5)*edge*center;
   if(snow){
    ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(0,0,p.size,0,TAU);ctx.fill();
    if(p.z>.85){ctx.globalAlpha*=.12;ctx.beginPath();ctx.arc(0,0,p.size*2,0,TAU);ctx.fill();}
   }else if(theme.motif==='leaf'){drawLeaf(ctx,p,elapsed);}
   else if(theme.motif==='petal'){
    ctx.rotate(p.angle);ctx.scale(p.size*(.3+Math.abs(Math.cos(elapsed*.6+p.phase))*.7),p.size);
    const g=ctx.createLinearGradient(-1,-1,1,1);g.addColorStop(0,p.color);g.addColorStop(1,theme.colors[(p.variant+1)%theme.colors.length]);ctx.fillStyle=g;ctx.beginPath();if(theme.id==='valentine'&&p.variant%3===0)heart(ctx);else petal(ctx);ctx.fill();
   }else if(theme.motif==='confetti'){
    ctx.rotate(p.angle);ctx.scale(1,.15+Math.abs(Math.cos(elapsed+p.phase))*.85);ctx.fillStyle=p.color;ctx.fillRect(-p.size*.45,-p.size*1.2,p.size*.9,p.size*2.4);
   }else{
    const radius=p.size*(theme.motif==='light'?3:1.6);ctx.globalAlpha*=.5+.25*Math.sin(elapsed*.6+p.phase);
    const g=ctx.createRadialGradient(0,0,0,0,0,radius);g.addColorStop(0,p.color+'cc');g.addColorStop(.3,p.color+'60');g.addColorStop(1,p.color+'00');ctx.fillStyle=g;ctx.fillRect(-radius,-radius,radius*2,radius*2);
   }
   ctx.restore();
  }
  ctx=layers[1];if(snow)drawDeposits();
  drawFloor(dt);
  for(const c of crumbs){c.age+=dt;c.vy+=dt*45;c.x+=dt*c.vx;c.y+=dt*c.vy;ctx.globalAlpha=Math.max(0,1-c.age/3);ctx.fillStyle='#edf2f7';ctx.beginPath();ctx.arc(c.x,c.y,c.size,0,TAU);ctx.fill();}ctx.globalAlpha=1;crumbs=crumbs.filter(c=>c.age<3);
 }
 resize();window.addEventListener('pointermove',onPointer,{passive:true});document.documentElement.addEventListener('pointerleave',leave);window.addEventListener('blur',leave);window.addEventListener('resize',resize);window.addEventListener('scroll',scheduleMeasure,{passive:true,capture:true});
 const observer=new ResizeObserver(scheduleMeasure);observer.observe(document.body);
 frame=requestAnimationFrame(render);
 const stop=()=>{disposed=true;cancelAnimationFrame(frame);cancelAnimationFrame(measureFrame);observer.disconnect();window.removeEventListener('pointermove',onPointer);document.documentElement.removeEventListener('pointerleave',leave);window.removeEventListener('blur',leave);window.removeEventListener('resize',resize);window.removeEventListener('scroll',scheduleMeasure,true);for(const layer of layers)layer.clearRect(0,0,width,height);};
 return {stop,sweep};
}
