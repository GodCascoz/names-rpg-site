// Tuple order is shared with ny_lab.packet17. The server assigns the seat.
import {modelKey,modelId} from '../v3/catalog.h18.js?rev=afaed6b';
const poses=['idle','wave','cast','hero','surprise','hover','sit','sit_idle','stand_up','lie','lie_idle','get_up','takeoff','land'];
export function pack(p){
 return [p.seq,modelId(p.avatar),p.at[0],p.at[1],p.to?.[0]??-1,p.to?.[1]??-1,
  p.d,p.z,poses.indexOf(p.pose),p.speed,Number(p.aura)];
}
export function unpack([seq,avatar,x,y,tx,ty,d,z,pose,speed,aura]){
 return {seq,avatar:modelKey(avatar),at:[x,y],to:tx<0?null:[tx,ty],d,z,pose:poses[pose],speed,aura:aura===1};
}

// One in-flight read and a single replaceable outgoing sample. Room size
// changes polling cadence, not the local physics clock or the drawing scale.
export function stream({rpc,deliver,fail}){
 let pending,after=0,known={},started=false,closed=false,inflight=false;
 let sceneRev=0,sceneCmd=null,air=0,hubAt=0,refresh=false;
 let whispers=[],roster,rosterTag;
 let urgent=false,previousPose='';
 let count=1,timer,last=0,due=0,failures=0,activeUntil=0,hiddenAt=0;
 const controller=new AbortController();
 // Keep legacy and idle polling budgets. Only speed up active rooms
 // after the server has negotiated conditional roster delivery.
 const baseline=()=>Math.min(950,Math.max(330,18*count));
 const cadence=()=>rosterTag?Math.min(950,Math.max(330,14*count)):baseline();
 function schedule(delay){
  if(closed||document.hidden||inflight)return;
  const next=performance.now()+delay;
  if(timer&&due<=next)return;
  clearTimeout(timer);due=next;timer=setTimeout(poll,delay);
 }
 async function poll(){
  timer=null;
  if(closed||inflight||document.hidden)return;
  inflight=true;last=performance.now();
  const sample=pending,first=!started;urgent=false;
  let wait=0;
  try{
   const item={join:first,after,known,sceneRev,air,hub:first||refresh||last>=hubAt};
   if(item.hub&&rosterTag)item.rosterTag=rosterTag;
   if(whispers.length)item.whisperAfter=whispers.at(-1).id;
   refresh=false;
   const command=sceneCmd;
   if(command)item.sceneCmd=command;
   if(sample)item.pose=sample;
   const result=await rpc(item,AbortSignal.any([controller.signal,AbortSignal.timeout(8000)]));
   if(closed)return;
   if(result.error){fail(Error(result.error));return}
   const hub=result.hub;
   if(hub){
    if(Array.isArray(hub.roster)){
     roster=hub.roster;rosterTag=hub.rosterTag;
    }else if(rosterTag&&hub.rosterTag===rosterTag&&item.rosterTag===rosterTag){
     hub.roster=roster;
    }else{
     // Do not advance any cursor with a missing or inconsistent snapshot.
     roster=rosterTag=undefined;refresh=true;throw Error('roster');
    }
   }
   const {peers,updates,events,ack,full}=result;
   const now=performance.now();
   const next={};
   for(const id of peers)if(known[id]!=null)next[id]=known[id];
   for(const [id,pose] of updates)next[id]=pose[0];
   if(pending?.[0]===ack)pending=null;
   known=next;after=result.after;started=true;failures=0;count=peers.length+1;
   if(updates.length||events.length||sample?.[9])activeUntil=now+4200;
   const {scene,sceneAck}=result;
   if(scene)sceneRev=scene.rev;
   if(command)sceneCmd=null;
   if(result.hub){
    hubAt=now+2300;
    whispers=whispers.concat(result.hub.whispers).slice(-50);
    result.hub.whispers=whispers;
   }
   if(result.air!=null)air=result.air;
   deliver({peers,updates,events,first,rtt:Math.round(now-last),scene,sceneAck,hub:result.hub});
   const interval=full?175:count===1?2800:now<activeUntil?cadence():Math.max(800,baseline()*1.65);
   wait=Math.max(100,interval*(.96+.08*Math.random())-(now-last));
   if(pending&&count>1)wait=Math.min(wait,Math.max(100,(urgent?250:cadence())-(now-last)));
  }catch(e){
   if(closed)return;
   if(e.message==='42501'||++failures>=3){fail(e);return}
   wait=900*failures;
  }finally{inflight=false;schedule((sceneCmd||refresh)&&!failures?0:wait)}
 }
 function visibility(){
  if(document.hidden){hiddenAt=performance.now();clearTimeout(timer);timer=null;return}
  if(hiddenAt&&performance.now()-hiddenAt>35000){fail(Error('expired'));return}
  schedule(0);
 }
 document.addEventListener('visibilitychange',visibility);
 schedule(0);
 return {
  refresh(){refresh=true;schedule(0)},
  publish({kind,value}){
   if(closed||!started||sceneCmd)return false;
   sceneCmd={kind,value,base:sceneRev,id:crypto.randomUUID()};
   schedule(0);return true;
  },
  retrySeat(id,seq){
   if(known[id]===seq)delete known[id];
  },
  sample(packet){
   // Do not queue every step. Prioritize a new gesture over routine corrections.
   urgent||=packet.pose!==previousPose&&['wave','cast','hero','surprise'].includes(packet.pose);
   previousPose=packet.pose;
   pending=pack(packet);
   if(!failures&&count>1)schedule(Math.max(0,(urgent?250:cadence())-(performance.now()-last)));
  },
  close(){
   closed=true;controller.abort();clearTimeout(timer);
   document.removeEventListener('visibilitychange',visibility);
  }
 };
}
