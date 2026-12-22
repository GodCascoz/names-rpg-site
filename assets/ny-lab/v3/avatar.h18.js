import {ppm} from '../v2/district.h18.js?rev=84d0e7d';
import {supportFor} from './support.h18.js?rev=afaed6b';
import {walkIndex} from './gait.h18.js?rev=afaed6b';
import strides from './stride-frames.h18.js?rev=afaed6b';
import {models,canonical} from './catalog.h18.js?rev=afaed6b';
export {models};
export const directions=['S','SO','O','NO','N','NE','L','SE'];
export const labels={idle:'Parado',walk:'Andar',run:'Correr',sit:'Sentar',sit_idle:'Sentado',stand_up:'Levantar',
 lie:'Deitar',lie_idle:'Deitado',get_up:'Levantar',takeoff:'Decolar',hover:'Pairar',fly:'Voar',land:'Pousar',
 wave:'Acenar',cast:'Conjurar',hero:'Pose heroica',surprise:'Surpresa'};
const next={sit:'sit_idle',lie:'lie_idle',get_up:'idle',stand_up:'idle',takeoff:'hover',land:'idle'};
const up={sit_idle:'stand_up',lie_idle:'get_up'};
export const duration={wave:8/9,cast:1.4,surprise:1,hero:2};
export const pace=Object.freeze({walk:3.15,run:5.1,fly:4.5});
export function cycleLength(support,meters,speed,running=false){
 return Math.max(support.cycle*meters,speed/(running?3:2.5));
}
export class Avatar {
 constructor(atlas,model,rigged=true){
  this.atlas=atlas;this.model=model;
  this.strideFrames=rigged&&strides[model.key];
  this.support=supportFor(model.key,!!this.strideFrames);this.rehearsal=false;
  this.pose='idle';this.state='idle';this.action=null;
  this.aura=false;this.running=false;this.z=0;this.time=0;this.phase=0;
  this.actTime=0;this.moving=false;
 }
 get ready(){return this.pose==='idle'||this.pose==='hover'}
 get speed(){
  if(!this.ready)return 0;
  if(this.pose==='hover')return pace.fly;
  if(this.rehearsal)return this.support.cycle*(models[this.model.key]||this.model).meters*this.atlas.clips.walk[0]/8;
  return this.running?pace.run:pace.walk;
 }
 get busy(){return !!(next[this.pose]||this.action)}
 transition(pose){this.pose=pose;this.time=0;this.action=null}
 command(name,{floor=true,flight=false,ceiling=0}={}){
  if(name==='aura'){this.aura=!this.aura;return true}
  if(name==='run'||name==='rehearse'){
   this.running=name==='run'&&!this.running;
   this.rehearsal=name==='rehearse'&&!this.rehearsal;
   return true;
  }
  if(next[this.pose])return false;
  if(name==='rise'&&up[this.pose])this.transition(up[this.pose]);
  else if(name==='flight'&&this.pose==='hover'&&floor)this.transition('land');
  else if(name==='flight'&&this.pose==='idle'&&flight&&floor&&ceiling>this.model.meters){
   this.lift=Math.min(1.8,ceiling-this.model.meters);
   this.transition('takeoff');
  }else if((name==='sit'||name==='lie')&&floor&&this.pose==='idle')this.transition(name);
  else if(duration[name]&&(this.pose==='idle'||(name==='cast'&&this.pose==='hover'))){
   this.action=name;this.actTime=0;
  }else return false;
  return true;
 }
 advance(dt,wantsMove){
  this.time+=dt;this.actTime+=dt;
  if(this.actTime>=duration[this.action])this.action=null;
  if(next[this.pose]){
   const [fps,seq]=this.atlas.clips[this.pose];
   const t=Math.min(1,this.time*fps/seq[0].length);
   if(this.pose==='takeoff'||this.pose==='land'){
    const ease=t*t*(3-2*t);
    this.z=this.lift*(this.pose==='land'?1-ease:ease);
   }
   if(t===1)this.transition(next[this.pose]);
  }
  if(wantsMove){
   if(up[this.pose])this.transition(up[this.pose]);
   if(this.action!=='cast')this.action=null;
  }
 }
 animate(moving,distance,from,to){
  this.moving=moving&&this.ready;
  this.state=this.moving?(this.pose==='hover'?'fly':this.running?'run':'walk'):this.pose;
  if(!this.moving){this.phase=0;this.strideX=this.strideY=undefined;return}
  // Click routes and keyboard diagonals need not follow an exact compass axis.
  // Work on the ground plane only. The terrain projection already handles Z.
  if(this.rehearsal&&this.state==='walk'&&distance>0&&from&&to){
   const scale=this.support.step/(ppm*distance);
   this.strideX=(to[0]-from[0])*scale;
   this.strideY=(to[1]-from[1])*scale;
  }
  // A shared outfit changes visual cadence only, never map speed or collision rules.
  const meters=this.visualMeters??this.model.meters;
  let cycle=2*meters*this.atlas.stride;
  if(this.state!=='fly'){
   // Rehearsal uses measured sole travel. Transit preserves map speed.
   // Eight poses at 20 poses/s give 3 display frames per pose at 60 Hz.
   // Limit transit cadence below running without moving the sprite pivot.
   cycle=this.rehearsal?this.support.cycle*meters:cycleLength(this.support,meters,this.speed,this.running);
  }
  this.phase=(this.phase+distance/cycle)%1;
  if(this.state==='walk'&&!this.rehearsal){
   // Floating point sums can miss a pose boundary by a few ulps. Snap
   // only at the boundary so the sole and the sprite change together.
   const boundary=Math.round(this.phase*8)/8;
   if(Math.abs(this.phase-boundary)<1e-10)this.phase=boundary%1;
  }
 }
 frame(direction){
  const ground=this.pose==='idle'&&!this.moving;
  let clip=this.state==='run'?'walk':this.state;
  if(ground&&['wave','cast','surprise'].includes(this.action))clip='wave';
  if(ground&&this.action==='hero')clip='takeoff';
  const [fps,seq]=this.atlas.clips[clip],frames=seq[direction];
  let i=Math.floor(this.time*fps)%frames.length;
  if(this.moving&&clip==='walk'){
   i=walkIndex(this);
   if(this.strideFrames)return [this.atlas.sheets,...this.strideFrames[direction][i]];
  }else if(this.moving)i=Math.floor(this.phase*frames.length);
  else if(ground&&this.action){
   const t=this.actTime/duration[this.action];
   i=this.action==='wave'?Math.floor(t*frames.length):
    Math.round(Math.min(1,5*t,5*(1-t))*(this.action==='hero'?2:4));
  }
  return frames[i];
 }
}

// Share textures and in-flight decodes, never movement or custom art.
const sheets=new Map();
export async function loadModel(input){
 const key=canonical(input);
 if(typeof key!=='string'||!Object.hasOwn(models,key))throw Error('Avatar inválido');
 if(!sheets.has(key))sheets.set(key,decodeModel(key).catch(e=>{sheets.delete(key);throw e}));
 const {atlas,images}=await sheets.get(key);
 const avatar=new Avatar(atlas,models[key],images.length>atlas.sheets);
 avatar.images=images;
 return avatar;
}
async function decodeModel(key){
 const {default:atlas}=await import('./'+key+'.js');
 const decode=async file=>{
  const img=new Image();
  img.src=new URL(file,import.meta.url);
  await img.decode();
  return img;
 };
 // Decode the additional sheet alongside the original textures. A missing
 // sheet must also restore the original contact coordinates and cadence.
 const tasks=Array.from({length:atlas.sheets},(_,i)=>decode(key+'-'+i+'.webp'));
 if(strides[key])tasks.push(decode(key+'-stride.webp').catch(()=>{
  console.warn('Passada original ativa para '+models[key].name);
  return null;
 }));
 const images=(await Promise.all(tasks)).filter(Boolean);
 return {atlas,images};
}
