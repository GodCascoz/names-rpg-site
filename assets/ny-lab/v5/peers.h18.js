import {canonical} from '../v3/catalog.h18.js?rev=afaed6b';
import {Avatar,loadModel,models,labels} from '../v3/avatar.h18.js?rev=afaed6b';
import {clear,dist,allowed} from '../v2/district.h18.js?rev=84d0e7d';

// Inbound motion is cosmetic only. Never apply it to the local player.
const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&allowed(p);
export function validPacket(p){
 return p&&Number.isSafeInteger(p.seq)&&p.seq>0&&typeof p.avatar==="string"&&Object.hasOwn(models,p.avatar)&&
  Number.isInteger(p.d)&&p.d>=0&&p.d<8&&Number.isFinite(p.z)&&p.z>=0&&p.z<=1.8&&
  ([0,3.15,5.1,4.5].includes(p.speed)||(Number.isFinite(p.speed)&&p.speed>=1&&p.speed<=1.5))||false;
}
export function receives(p,prior,now){
 if(!validPacket(p)||!point(p.at)||!Number.isFinite(p.speed)||!Object.hasOwn(labels,p.pose)||
  !['idle','wave','cast','hero','surprise','hover','sit','sit_idle','stand_up','lie','lie_idle','get_up','takeoff','land'].includes(p.pose))return false;
 if(p.to!==null&&(!point(p.to)||!clear(p.at,p.to)))return false;
 if(!prior)return true;
 const age=(now-prior.atMs)/1000;
 return p.seq>prior.packet.seq&&age>=.045&&dist(p.at,prior.packet.at)<=5.1*age+1.3&&
  (age>1.3||clear(prior.packet.at,p.at));
}
export function budget(count){
 // Local MessageChannel only. The parent samples this buffer at network cadence.
 return count>24?180:130;
}
export function transmitter(send){
 let seq=0,last=-Infinity,state='',prev,dir,dirty=false;
 return (hero,actor,now,count,force=false)=>{
  dirty||=force;
  if(!actor||now-last<budget(count))return;
  const {pos,route,direction}=hero;
  const to=route[0]??null;
  const pose=actor.action??actor.pose;
  const speed=hero.moving?actor.speed:0;
  const key=[actor.model.key,direction,pose,actor.aura,speed,to?.[0],to?.[1]].join('/');
  if(!dirty&&!speed&&key===state&&now-last<12000&&prev?.[0]===pos[0]&&prev?.[1]===pos[1])return;
  let target=to;
  if(!dirty&&!to&&speed&&prev&&now>last){
   const dx=pos[0]-prev[0],dy=pos[1]-prev[1];
   const f=Math.min(6,Math.min(880,300+12*count)/(now-last));
   const candidate=[pos[0]+dx*f,pos[1]+dy*f];
   if(dir===direction&&point(candidate)&&clear(pos,candidate))target=candidate;
  }
  dirty=false;prev=pos.slice();dir=direction;state=key;last=now;
  send({seq:++seq,at:prev,to:target&&clear(pos,target)?target:null,avatar:actor.model.key,
   d:direction,pose,z:actor.z,aura:!!actor.aura,speed});
 };
}
export class Crowd{
 constructor(){this.people=new Map();this.sheets=new Map();this.order=[]}
 retain(ids){
  const live=new Set(ids);
  for(const id of this.people.keys())if(!live.has(id))this.people.delete(id);
  for(const key of this.sheets.keys()){
   if(!Array.from(this.people.values()).some(p=>p.packet.avatar===key))this.sheets.delete(key);
  }
 }
 receive(id,packet,now,local){
  if(packet&&canonical(packet.avatar)!==packet.avatar)packet={...packet,avatar:canonical(packet.avatar)};
  let p=this.people.get(id);
  if(!receives(packet,p,now))return p&&packet.seq>p.packet.seq&&now-p.atMs<1600?false:undefined;
  if(p&&p.packet.avatar===packet.avatar&&p.packet.speed===0&&packet.speed===0&&
     p.packet.at[0]===packet.at[0]&&p.packet.at[1]===packet.at[1]&&p.pose===packet.pose&&
     p.direction===packet.d&&p.packet.aura===packet.aura&&p.packet.z===packet.z){
   p.packet=packet;p.atMs=now;return;
  }
  if(!p||p.packet.avatar!==packet.avatar){
   p={seat:id,pos:packet.at.slice(),key:packet.avatar,packet,atMs:now};
   this.people.set(id,p);
   if(local?.model.key===packet.avatar)this.spawn(p,local);
   else{
    if(!this.sheets.has(p.key))this.sheets.set(p.key,loadModel(p.key));
    this.sheets.get(p.key).then(src=>{if(this.people.get(id)===p)this.spawn(p,src)})
     .catch(()=>{this.sheets.delete(p.key);this.people.delete(id)});
   }
  }
  p.atMs=now;p.packet=packet;p.settled=false;
  p.length=packet.to?dist(packet.to,packet.at):0;
 }
 spawn(p,src){
  const a=p.actor=new Avatar(src.atlas,models[src.model.key],!!src.strideFrames);
  a.images=src.images;
 }
 update(now,dt){
  const order=this.order;order.length=0;
  const k=1-Math.exp(-Math.min(.2,dt)*13);
  this.active=false;
  for(const p of this.people.values()){
   const a=p.actor,q=p.packet;
   if(!a)continue;
   order.push(p);
   if(p.settled&&!a.action){
    if(a.aura||a.pose==='hover')a.time+=dt;
    continue;
   }
   this.active=true;
   const age=(now-p.atMs)/1000,b=q.to||q.at;
   const f=p.length?Math.min(1,Math.min(age,1.1)*q.speed/p.length):0;
   const old=p.pos;
   const dx=q.at[0]+(b[0]-q.at[0])*f-old[0],dy=q.at[1]+(b[1]-q.at[1])*f-old[1];
   const near=dx*dx+dy*dy<.0025;
   const next=[old[0]+dx*(near?1:k),old[1]+dy*(near?1:k)];
   // Extrapolation is visual only and never cuts across a solid or a step.
   if(dx!==0||dy!==0)p.pos=allowed(next)&&clear(old,next)?next:q.at.slice();
   const moved=near?0:dist(old,p.pos);
   a.aura=q.aura===true;a.z=q.z;a.running=q.speed===5.1;
   if(p.pose!==q.pose){
    p.pose=q.pose;
    a.transition(q.z>0?'hover':'idle');
    if(['wave','cast','surprise','hero'].includes(q.pose))a.command(q.pose);
    else a.transition(q.pose);
   }
   a.time+=dt;a.actTime+=dt;
   if(a.action&&a.actTime>=({wave:8/9,cast:1.4,hero:2,surprise:1})[a.action])a.action=null;
   a.animate(q.speed>0&&moved>.0001,moved);
   p.direction=q.d;
   p.settled=near&&(!p.length||!q.speed||f===1||age>=1.1);
  }
  return order;
 }
}
