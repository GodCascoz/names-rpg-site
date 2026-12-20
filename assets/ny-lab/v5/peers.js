import {Avatar,loadModel,models,labels} from '../v3/avatar.js?v=3.6';
import {clear,dist,allowed} from '../v2/district.js';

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
 return Math.max(270,Math.ceil(count*count*1000/55));
}
export function transmitter(send){
 let seq=0,last=-Infinity,state='',prev,dir,dirty=false;
 return (hero,actor,now,count,force=false)=>{
  if(count<2){state='';prev=null;return}
  dirty||=force;
  if(!actor||now-last<budget(count))return;
  const {pos,route,direction}=hero;
  const to=route[0]??null;
  const pose=actor.action??actor.pose;
  const speed=hero.moving?actor.speed:0;
  const key=[actor.model.key,direction,pose,actor.aura,speed,to?.[0],to?.[1]].join('/');
  if(!dirty&&key===state&&now-last<(speed?900:4500))return;
  let target=to;
  if(!to&&speed&&prev&&now>last){
   const dx=pos[0]-prev[0],dy=pos[1]-prev[1];
   const f=Math.min(1,350/(now-last));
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
  for(const id of this.people.keys())if(!ids.includes(id))this.people.delete(id);
  for(const key of this.sheets.keys()){
   if(!Array.from(this.people.values()).some(p=>p.packet.avatar===key))this.sheets.delete(key);
  }
 }
 receive(id,packet,now,local){
  let p=this.people.get(id);
  if(!receives(packet,p,now))return;
  if(!p||p.packet.avatar!==packet.avatar){
   p={pos:packet.at.slice(),key:packet.avatar,packet,atMs:now};
   this.people.set(id,p);
   if(local?.model.key===packet.avatar)this.spawn(p,local);
   else{
    if(!this.sheets.has(p.key))this.sheets.set(p.key,loadModel(p.key));
    this.sheets.get(p.key).then(src=>{if(this.people.get(id)===p)this.spawn(p,src)})
     .catch(()=>{this.sheets.delete(p.key);this.people.delete(id)});
   }
  }
  p.atMs=now;p.packet=packet;
 }
 spawn(p,src){
  const a=p.actor=new Avatar(src.atlas,src.model,!!src.strideFrames);
  a.images=src.images;
 }
 update(now,dt){
  const order=this.order;order.length=0;
  for(const p of this.people.values()){
   const age=(now-p.atMs)/1000,a=p.actor,q=p.packet;
   if(!a||age>Math.max(16,budget(this.people.size+1)/1000+5))continue;
   const b=q.to||q.at,len=dist(b,q.at);
   const f=len?Math.min(1,Math.min(age,1.1)*q.speed/len):0;
   const target=q.at.map((v,i)=>v+(b[i]-v)*f);
   const old=p.pos;
   const k=1-Math.exp(-Math.min(.2,dt)*16);
   const next=old.map((v,i)=>v+(target[i]-v)*k);
   p.pos=clear(old,next)&&allowed(next)?next:q.at.slice();
   const moved=dist(old,p.pos);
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
   p.direction=q.d;order.push(p);
  }
  return order.sort((a,b)=>a.pos[1]-b.pos[1]);
 }
}
