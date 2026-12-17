import {atlas} from './frames.js';
import {Walker,MotionClock} from './movement.js';
import {height,world,clamp,screen,dist,pick,kind,build,cells,lamps,solids,clues,C,ppm} from './district.js';
const $=s=>document.querySelector(s),cv=$('canvas'),ctx=cv.getContext('2d');
const hero=new Walker(),seen=new Set(),keys=new Set(),pointers=new Map();
const clock=new MotionClock(hero);
let routeStart=null,pausedAt=null,routeTime='';
const camera={x:768,y:650,z:1,follow:true},view=p=>[(p[0]-camera.x)*camera.z+innerWidth/2,(p[1]-camera.y)*camera.z+innerHeight/2];
const inverse=([x,y])=>[camera.x+(x-innerWidth/2)/camera.z,camera.y+(y-innerHeight/2)/camera.z];
let ratio,min,max,drag,task=null,debug=false,toast,touchGap,mesh;
const msg=$('#msg'),panel=$('aside'),help=$('#helpbox'),info=$('#info');
function say(s,ms=2300){
 clearTimeout(toast);msg.textContent=s;
 if(ms)toast=setTimeout(()=>msg.textContent='',ms);
}
function follow(b){camera.follow=b;$('#follow').setAttribute('aria-pressed',String(b))}
function limit(){
 for(const [key,size,viewport] of [['x',1536,innerWidth],['y',1024,innerHeight]]){
  const b=Math.min(size/2,viewport/(2*camera.z));
  camera[key]=clamp(camera[key],b,size-b);
 }
}
function resize(){
 ratio=Math.min(devicePixelRatio||1,2);
 cv.width=innerWidth*ratio;cv.height=innerHeight*ratio;
 min=Math.min(innerWidth/1536,innerHeight/1024);
 max=Math.max(2.5,min*3);
 camera.z=clamp(Math.max(innerWidth/1520,Math.min(innerHeight/650,1.24)),min,max);
 limit();
}
function zoom(k,focus=[innerWidth/2,innerHeight/2]){
 const a=inverse(focus);
 camera.z=clamp(camera.z*k,min,max);
 const b=inverse(focus);
 camera.x+=a[0]-b[0];camera.y+=a[1]-b[1];limit();
}
function center(){
 follow(true);
 const [x,y]=screen(hero.pos);
 camera.x=x;camera.y=y-90;limit();
}
function dismiss(){panel.hidden=help.hidden=true;msg.textContent=''}
function examine(i){
 const c=clues[i];
 if(dist(hero.pos,c.place)>1.15)return;
 dismiss();seen.add(i);hero.direction=c.face;
 panel.hidden=false;
 panel.querySelector('h2').textContent=c.name;
 panel.querySelector('p').textContent=c.story+(seen.size===3?' As três pistas se encaixam. O endereço oculto é 177A, Bleecker Street.':'');
 $('#score').textContent=seen.size+' / 3';
 c.button.classList.add('done');
}
function go(p,i=null){
 const start=performance.now();
 clock.reset(start);
 routeTime='';routeStart=null;
 dismiss();task=null;
 if(!hero.go(p)){hero.route=[];say('Passagem bloqueada');return}
 routeStart=start;task=i;follow(true);cv.focus({preventScroll:true});
}
clues.forEach((c,i)=>{
 const b=document.createElement('button');c.button=b;
 b.textContent=c.name;b.onclick=()=>go(c.place,i);$('footer').append(b);
});
$('#plus').onclick=()=>zoom(1.22);
$('#minus').onclick=()=>zoom(1/1.22);
$('#follow').onclick=center;
$('#fit').onclick=()=>{follow(false);camera.z=min;limit()};
$('#mesh').onclick=()=>{debug=!debug;info.hidden=!debug;$('#mesh').setAttribute('aria-pressed',String(debug))};
$('#help').onclick=()=>{panel.hidden=true;msg.textContent='';help.hidden=!help.hidden};
$('aside button').onclick=$('#helpbox button').onclick=dismiss;
const point=e=>[e.clientX,e.clientY];
cv.onpointerdown=e=>{
 cv.focus();cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));
 drag={start:point(e),pan:pointers.size>1};
 if(pointers.size===2)touchGap=gap();
};
function gap(){const [a,b]=[...pointers.values()];return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))}
cv.onpointermove=e=>{
 const prev=pointers.get(e.pointerId);
 if(!prev||!drag)return;
 const [x,y]=point(e);pointers.set(e.pointerId,[x,y]);
 if(Math.hypot(x-drag.start[0],y-drag.start[1])>5)drag.pan=true;
 if(!drag.pan)return;
 follow(false);
 if(pointers.size===2){const g=gap();zoom(g/touchGap);touchGap=g}
 else {camera.x-=(x-prev[0])/camera.z;camera.y-=(y-prev[1])/camera.z;limit()}
};
cv.onpointercancel=e=>{pointers.delete(e.pointerId);drag=null};
cv.onpointerup=e=>{
 pointers.delete(e.pointerId);
 if(drag&&!drag.pan){
  const p=inverse(point(e)),idx=clues.findIndex(({pin})=>Math.hypot(pin[0]-p[0],pin[1]-p[1])*camera.z<25);
  if(idx>=0)go(clues[idx].place,idx);
  else go(pick(p));
 }
 if(!pointers.size)drag=null;
};
cv.onwheel=e=>{e.preventDefault();follow(false);zoom(Math.exp(-e.deltaY*.001),point(e))};
const controls=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(controls.includes(e.code)){
  e.preventDefault();
  if(keys.has(e.code))return;
  updateMotion(performance.now());
  keys.add(e.code);routeStart=null;routeTime='';hero.route=[];dismiss();follow(true);task=null;
 }else if(e.code==='KeyE'){
  const i=clues.findIndex(c=>dist(hero.pos,c.place)<=1.15);
  if(i>=0)examine(i);else say('Aproxime-se de uma pista');
 }else if(e.code==='Escape')dismiss();
});
addEventListener('keyup',e=>{
 if(keys.has(e.code)){updateMotion(performance.now());keys.delete(e.code)}
});
addEventListener('blur',()=>keys.clear());
document.addEventListener('visibilitychange',()=>{
 keys.clear();
 const now=performance.now();
 if(document.hidden)pausedAt=now;
 else {
  if(routeStart!==null&&pausedAt!==null)routeStart+=now-pausedAt;
  pausedAt=null;
 }
 clock.reset(document.hidden?undefined:now);
 last=0;
});
addEventListener('resize',resize);
const held=(k,l)=>Number(keys.has(k)||keys.has(l));
const map=new Image(),sheet=new Image();
let mapTransform='';
map.alt='';
map.style.cssText='position:fixed;top:0;left:0;transform-origin:0 0;pointer-events:none;will-change:transform';
cv.style.position='relative';
cv.before(map);
map.src=new URL('village.webp',import.meta.url);
sheet.src=new URL('nexus.webp',import.meta.url);
function circle(x,y,r,fill){
 ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
}
function polygon(pts){
 ctx.beginPath();for(const [x,y] of pts)ctx.lineTo(x,y);ctx.closePath();
}
// Restore only pixels inside the object's silhouette, relative to its physical base.
const masks=lamps.map(([x,y,k])=>({x,y,w:24,points:[
 [-16,0],[-13,-21],[-7,-33],[-4,-144],[-10,-153],[-14,-188],[-4,-201],[0,-215],[5,-201],[15,-188],[11,-154],[4,-144],[6,-40],[12,-26],[16,0]
].map(([a,b])=>[x+a*k,y+b*k])}));
masks.push({x:414,y:494,w:33,points:[[385,493],[401,462],[403,361],[396,317],[437,310],[417,397],[416,465],[434,495]]},
 {x:605,y:635,w:55,points:[[570,630],[593,596],[579,483],[555,381],[605,350],[619,488],[642,617],[641,637]]},
 {x:846,y:713,w:45,points:[[831,704],[836,627],[850,625],[870,571],[870,553],[887,553],[888,583],[855,678],[855,710]]},
 {x:977,y:737,w:50,points:[[950,724],[955,648],[967,644],[985,585],[984,563],[1005,564],[1003,600],[977,680],[976,727]]},
 ...[[815,702],[1000,727]].map(([x,y])=>({x,y,w:26,points:[[-12,0],[-10,-13],[-23,-50],[0,-64],[22,-50],[10,-13],[13,0]].map(([a,b])=>[a+x,b+y])})));
function drawHero(t){
 const [x,y]=screen(hero.pos),a=hero.moving?atlas.walk:atlas.idle;
 const frames=a.directions[atlas.directions[hero.direction]];
 const f=frames[Math.floor((hero.moving?hero.travel:t/1000)*a.fps)%frames.length];
 const [,sx,sy,w,h,dx,dy]=f,k=1.8*ppm*C/atlas.height;
 ctx.fillStyle='#1d0c1baa';ctx.beginPath();ctx.ellipse(x,y,19,7,-.08,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#ffdc8b';ctx.lineWidth=1.5/camera.z;ctx.stroke();
 ctx.drawImage(sheet,sx,sy,w,h,x+dx*k,y+dy*k,w*k,h*k);
 for(const m of masks){
  if(hero.pos[1]>=m.y||Math.abs(x-m.x)>m.w+27||y<m.y-230)continue;
  ctx.save();polygon(m.points);ctx.clip();
  const left=m.x-m.w,top=m.y-235;
  ctx.drawImage(map,left,top,2*m.w,240,left,top,2*m.w,240);
  ctx.restore();
 }
}
function draw(t){
 const z=camera.z;
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,innerWidth,innerHeight);
 ctx.save();ctx.translate(...view([0,0]));ctx.scale(z,z);
 const [ox,oy]=view([0,0]);
 const transform='translate3d('+ox+'px,'+oy+'px,0) scale('+z+')';
 if(transform!==mapTransform){map.style.transform=transform;mapTransform=transform}
 if(debug){
  if(!mesh){
   mesh=document.createElement('canvas');mesh.width=1536;mesh.height=1024;
   const g=mesh.getContext('2d');
   for(const p of cells.values()){const [x,y]=screen(p);g.fillStyle=height(p)>.14?'#ffd972bb':'#61ffe08a';g.fillRect(x-2,y-2,4,4)}
   for(const [x,y,w,h] of solids){g.fillStyle='#ff3059b0';g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
  }
  ctx.drawImage(mesh,0,0);
  const xyz=world(hero.pos,height(hero.pos)).map(n=>n.toFixed(2));
  const text=kind(hero.pos)+' · XYZ '+xyz.join(' / ')+' m · 35°'+routeTime;
  if(info.textContent!==text)info.textContent=text;
 }
 if(hero.route.length){
  ctx.save();ctx.beginPath();ctx.moveTo(...screen(hero.pos));
  for(const p of hero.route)ctx.lineTo(...screen(p));
  ctx.setLineDash([4/z,6/z]);ctx.lineWidth=2/z;ctx.strokeStyle='#ffe4aabf';ctx.stroke();
  circle(...screen(hero.route.at(-1)),5/z,'#ffdf9d');ctx.restore();
 }
 drawHero(t);
 clues.forEach(({pin},i)=>{
  ctx.save();ctx.translate(...pin);ctx.scale(1/z,1/z);
  ctx.translate(0,Math.sin(t*.002+i)*2);
  const color=seen.has(i)?'#92edd2':'#ffda92';
  circle(0,0,15,'#15121dea');ctx.strokeStyle=color;ctx.lineWidth=1.4;ctx.stroke();
  ctx.fillStyle=color;ctx.font='bold 16px Georgia';ctx.textAlign='center';ctx.fillText(seen.has(i)?'✓':i+1,0,5);
  ctx.restore();
 });
 ctx.restore();
}
let last=0,paint=-Infinity;
function updateMotion(now){
 const x=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),y=held('KeyS','ArrowDown')-held('KeyW','ArrowUp');
 clock.advance(now,x,y);
 if(!hero.route.length&&routeStart!==null){
  routeTime=' · '+((now-routeStart)/1000).toFixed(2).replace('.',',')+' s';
  routeStart=null;
  if(task!==null){examine(task);task=null}
 }
}
function frame(t){
 requestAnimationFrame(frame);
 if(document.hidden)return;
 const now=performance.now();
 const dt=last?(now-last)/1000:0;
 last=now;
 const active=hero.moving||hero.route.length||keys.size||pointers.size;
 updateMotion(now);
 const oldX=camera.x,oldY=camera.y;
 if(camera.follow){
  const [u,v]=screen(hero.pos),alpha=1-Math.exp(-dt*8);
  camera.x+=(u-camera.x)*alpha;camera.y+=(v-camera.y-55/camera.z)*alpha;limit();
 }
 // Keep the camera responsive while limiting stationary map repaints.
 const settling=Math.abs(camera.x-oldX)+Math.abs(camera.y-oldY)>.05;
 if(active||settling||now-paint>=80){draw(t);paint=now}
}
resize();center();
Promise.all([map.decode(),sheet.decode()]).then(()=>{
 build();say('Escolha uma pista ou toque no chão para andar.',3600);
 cv.focus();requestAnimationFrame(frame);
}).catch(()=>say('Não foi possível carregar o mapa. Reabra o laboratório.',0));
