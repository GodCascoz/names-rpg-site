import {supportFor} from '../v3/support.h18.js?rev=afaed6b';
import {AvatarWalker} from '../v3/heading.h18.js?rev=84d0e7d';
import {cells,clear,height,ppm,S,screen} from '../v2/district.h18.js?rev=84d0e7d';
import {people,loadPeople,paintPerson} from './portraits.h18.js?rev=afaed6b';

const cycle=supportFor('axio',true).cycle;
const gap=(a,b)=>Math.hypot(a[0]-b[0],(a[1]-b[1])/S)/ppm;
const weatherRisk=new Set(['Nevasca','Tempestade','Tempestade de areia']);
const drops=new Set(['Chuva','Garoa','Tempestade']);
const radii=[0,2.4,4,6,8,11];
function face(a,b){
 const x=b[0]-a[0],y=(b[1]-a[1])/S;
 return Math.abs(x)>Math.abs(y)?x>0?6:2:y>0?0:4;
}
export function streetLife($,say){
 const density=$('#residents'),rank=$('#risk'),disaster=$('#evacuate');
 const list=[],pool=[],puddles=[];
 let ready=false,roomId=-1,offset=0,seed=1,accumulator=0;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const pick=()=>pool[Math.floor(random()*pool.length)];
 function populate(){
  list.length=0;
  if(!ready||!pool.length)return;
  const total=Number(density.value);
  for(let i=0;i<total;i++){
   let start,space=-1;
   for(let j=0;j<26;j++){
    const q=pick();
    const separation=list.reduce((d,n)=>Math.min(d,gap(n.pos,q)),Infinity);
    if(separation>space){space=separation;start=q}
   }
   if(space<1.25)break;
   const profile=people[(i+offset)%people.length];
   const n=Object.assign(new AvatarWalker(),{profile,pos:start,home:start,phase:0,
    wait:random()*2,think:i*.052,alert:0,fleeing:false,rain:false,blocked:0,mode:'walk'});
   list.push(n);
  }
 }
 const gallery=$('#portrait'),sheet=$('#portraits').getContext('2d');
 for(const p of people)gallery.add(new Option(p.name+' · '+p.age+' anos',p.id));
 const sky=$('#sky'),still=$('#still'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let timer;
 function preview(){
  clearTimeout(timer);
  const moving=sky.open&&!still.checked&&!reduced.matches&&!document.hidden;
  const phase=performance.now()*.007;
  if(moving)timer=setTimeout(preview,80);
  const profile=people[Number(gallery.value)];
  sheet.clearRect(0,0,600,300);
  for(const [i,direction] of [0,4,6].entries()){
   paintPerson(sheet,{profile,direction,moving,phase},100+i*200,270,244,0,!moving);
  }
 }
 gallery.onchange=preview;
 $('#skyButton').addEventListener('click',preview);
 sky.addEventListener('close',()=>clearTimeout(timer));
 still.addEventListener('change',preview);
 $('#resetSky').addEventListener('click',preview);
 document.addEventListener('visibilitychange',()=>{if(sky.open)preview()});
 loadPeople().then(()=>{ready=true;preview();populate()}).catch(()=>{
  density.disabled=true;say('Arte dos civis indisponível. O mapa continua acessível.',4500);
 });
 density.onchange=populate;
 $('#rotateCast').onclick=()=>{offset=(offset+3)%people.length;populate()};
 $('#resetSky').addEventListener('click',()=>{
  density.value='5';rank.value='0';disaster.checked=false;offset=Math.max(0,roomId)%people.length;populate();
 });
 function enter(area,indoor,hero,points){
  roomId=area.id;seed=817+roomId;offset=roomId%people.length;
  pool.length=list.length=puddles.length=0;accumulator=0;
  if(indoor)return;
  // Sample the existing walk grid once. Keep doorways, clues and arrivals free.
  const reserved=[hero.pos,...area.links.map(l=>l.place),...points.map(p=>p.place)];
  const interval=Math.max(1,Math.ceil(cells.size/230));
  let i=0;
  for(const p of cells.values()){
   if(i++%interval||height(p)>.14||reserved.some(q=>gap(p,q)<1.1))continue;
   if(clear([p[0]-12,p[1]], [p[0]+12,p[1]])&&clear([p[0],p[1]-6],[p[0],p[1]+6]))pool.push(p);
  }
  for(let j=0;j<38&&puddles.length<12&&pool.length;j++){
   const p=pick();
   if(puddles.every(q=>gap(p,q)>2.5))puddles.push(p);
  }
  populate();
 }
 function plan(n,source,fear,storm,wind,wet){
  const p=n.profile,mode=fear?'flee':storm?'shelter':wind?'wind':'walk';
  const change=mode!==n.mode;
  if(change){
   n.mode=mode;n.route=[];n.wait=0;n.moving=false;
   if(fear){n.alert=.9;n.direction=face(n.pos,source);n.wait=.13+random()*.27}
  }
  n.fleeing=fear;
  n.speed=p.pace*(fear?2.05:storm?1.44:wind? .76:wet?1.14:1);
  if(n.wait>0||n.route.length)return;
  let target,best=-Infinity;
  const reach=fear?10:storm?7:p.radius;
  const current=gap(n.pos,source);
  for(let i=0;i<28;i++){
   const q=pick(),travel=gap(n.pos,q);
   if(travel<1.1||travel>reach||gap(source,q)<.95)continue;
   if(!fear&&!storm&&gap(n.home,q)>Math.max(p.radius,gap(n.home,n.pos)-.3))continue;
   if(list.some(o=>o!==n&&(gap(o.pos,q)<1.05||o.route.length&&gap(o.route[0],q)<.95)))continue;
   let score=random()+travel*.12;
   if(fear){
    const away=gap(source,q)-current;
    if(away<.5)continue;
    score+=away;
   }else if(storm||wet){
    // Prefer the building side and raised pavements in bad weather.
    score+=(n.pos[1]-q[1])/60+height(q)*6;
    if(storm&&q[1]>n.pos[1]+10)continue;
   }else score-=gap(n.home,q)*.1;
   if(wet&&puddles.some(r=>gap(q,r)<.86))score-=2;
   if(score<=best||!clear(n.pos,q))continue;
   best=score;target=q;
  }
  if(target)n.route=[target];
  else {n.wait=.6+random();n.direction=face(n.pos,source)}
 }
 function advance(dt,hero,actor,peers,e,incident=null){
  if(!list.length||!e)return;
  accumulator+=Math.min(.1,dt);
  if(accumulator<1/30)return;
  const step=accumulator;accumulator=0;
  const wet=e.strength>.12&&drops.has(e.climate);
  const storm=e.strength>.4&&weatherRisk.has(e.climate);
  const wind=e.strength>.25&&e.climate==='Ventania';
  for(const n of list){
   n.rain=wet&&!storm;
   n.alert=Math.max(0,n.alert-step);n.wait-=step;n.think-=step;
   if(n.think<=0){
    n.think=.34+random()*.12;
    let source=hero.pos;
    const base=radii[Number(rank.value)];
    let danger=(disaster.checked?36:Math.max(base,actor.action==='cast'?(radii[actor.threat]||5):actor.aura?2.5:0))*n.profile.vigilance-gap(n.pos,source);
    if(incident){
     const impact=75*n.profile.vigilance-gap(n.pos,incident);
     if(impact>danger){danger=impact;source=incident}
    }
    for(const peer of peers){
     const radius=peer.actor.action==='cast'?5:peer.actor.aura?2.5:0;
     if(!radius)continue;
     const impact=radius*n.profile.vigilance-gap(n.pos,peer.pos);
     if(impact>danger){danger=impact;source=peer.pos}
    }
    plan(n,source,!!incident||disaster.checked||danger>(n.fleeing?-.8:0),storm,wind,wet);
   }
   if(!n.route.length){n.moving=false;continue}
   const from=n.pos,goal=n.route[0];
   n.tick(step);
   const closer=(q,r)=>gap(n.pos,q)<r&&gap(n.pos,q)<gap(from,q);
   if(closer(hero.pos,.84)||list.some(o=>o!==n&&closer(o.pos,.78))||peers.some(o=>closer(o.pos,.72))){
    n.pos=from;n.moving=false;n.blocked+=step;n.route=[goal];
    if(n.blocked>.42){n.route=[];n.blocked=0;n.wait=random()*.48}
    continue;
   }
   n.blocked=0;
   const stride=Math.max(cycle*n.profile.meters,n.speed/(n.fleeing?3:2.5));
   n.phase=(n.phase+gap(from,n.pos)*2*Math.PI/stride)%(2*Math.PI);
   if(!n.route.length){
    n.wait=n.fleeing? .1:storm?3+random()*4:.7+random()*2.3;
    n.direction=storm?4:0;n.moving=false;
   }
  }
 }
 function water(c,e){
  if(!drops.has(e.climate)||!e.strength)return;
  c.save();c.globalAlpha=e.strength*.55;
  for(const p of puddles){
   const [x,y]=screen(p);
   c.fillStyle='#8fbad4';c.beginPath();c.ellipse(x,y,22,5,0,0,Math.PI*2);c.fill();
   const r=2+((e.t*17+x)%12);
   c.strokeStyle='#e7f8ff';c.lineWidth=1;c.beginPath();c.ellipse(x,y,r,r*.25,0,0,Math.PI*2);c.stroke();
  }
  c.restore();
 }
 return {enter,advance,water,list};
}
