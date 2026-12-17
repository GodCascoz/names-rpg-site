import {match,rigSupport} from './gait.js';
import {C,S} from '../v2/district.js';

// Sole centres in a 150-unit upright reference, sampled from the original walk.
// Each contact lasts four frames. For covered boots the anchor is estimated
// from the opposite leg, never from the bottom of a cape or tail.
const profiles={
 axoloteu:{step:6.25,seat:.20,back:.128,swap:true,tracks:[
  [10,11,10,8,10,4,10,1, -10,11,-10,8,-10,4,-10,1],
  [-6,11,-2,8,3,6,8,3, -18,3,-14,0,-10,-3,-5,-5],
  [-16,6,-10,6,-4,6,3,6, -16,-5,-10,-5,-4,-5,3,-5],
  [-16,-3,-12,0,-8,3,-3,6, 0,-8,4,-5,9,-3,13,0],
  [-10,-9,-10,-6,-10,-3,-10,0, 10,-9,10,-6,10,-3,10,0]
 ]},
 axio:{step:8.25,seat:.18,back:.09,swap:false,tracks:[
  [14,9,14,5,14,1,14,-3, -14,9,-14,5,-14,1,-14,-3],
  [-23,1,-18,-2,-13,-5,-7,-8, 0,11,6,8,12,5,17,2],
  [-21,-6,-14,-6,-6,-6,3,-6, -20,6,-13,6,-5,6,4,6],
  [-4,-9,2,-6,7,-3,12,0, -17,-1,-11,2,-6,5,0,8],
  [-11,-9,-11,-5,-11,-1,-11,3, 11,-9,11,-5,11,-1,11,3]
 ]},
 morrigan:{step:11.75,seat:.265,back:.14,swap:true,tracks:[
  [14,17,14,11,14,5,14,-1, -14,17,-14,11,-14,5,-14,-1],
  [-9,17,-1,12,7,8,15,3, -30,6,-22,1,-14,-3,-6,-8],
  [-27,8,-16,8,-4,8,9,8, -27,-7,-16,-7,-4,-7,9,-7],
  [-28,-5,-20,0,-12,4,-4,9, -4,-15,4,-10,12,-5,20,0],
  [-14,-16,-14,-10,-14,-4,-14,2, 14,-16,14,-10,14,-4,14,2]
 ]}
};
// Fit one ground point per stance, centred around the original sprite pivot.
// Only contact coordinates are reflected. The eight directional images stay intact.
export function supportFor(key,rigged=false){
 if(rigged){
  const {step,contacts}=rigSupport(key);
  const {seat,back}=profiles[key];
  return {seat,back,contacts,step,cycle:8*C*step/150,rigged:true};
 }
 const {step,seat,back,swap,tracks}=profiles[key];
 const contacts=Array.from({length:8},(_,d)=>{
  const a=d*Math.PI/4,mirror=d>4,points=tracks[mirror?8-d:d];
  const dx=-Math.sin(a)*step,dy=Math.cos(a)*step*S;
  return Array.from({length:8},(_,i)=>{
   const n=2*(mirror&&swap?(i+4)%8:i),start=n-n%8;
   const centre=j=>(points[j]+points[j+2]+points[j+4]+points[j+6])/4;
   const sign=mirror?-1:1;
   return {x:sign*points[n],y:points[n+1],mx:sign*centre(start),my:centre(start+1),dx,dy};
  });
 });
 return {seat,back,contacts,step,cycle:8*C*step/150};
}
export function foot(actor,d){
 const u=actor.phase*8;
 const seq=actor.support.contacts[d];
 if(!actor.rehearsal&&actor.model.key==='morrigan'){
  const {frame,drop}=match[Math.floor(u%4*32)];
  const base=u>=4?4:0;
  const planted=seq[base+Math.min(3,frame)];
  // In double support keep measuring the trailing boot, not the new heel.
  const extra=frame===4?1:0;
  const x=planted.x-extra*planted.dx,y=planted.y-extra*planted.dy;
  const follow=.022*Math.sin(Math.PI*(u%4)/2),angle=d*Math.PI/4;
  return {x:x/150,y:y/150,shiftX:-Math.sin(angle)*follow,
   shiftY:Math.cos(angle)*S*follow+drop};
 }
 const p=seq[Math.floor(u)];
 // Cancel subframe drift only at the calibrated pace. Never shift collisions.
 const t=2-u%4;
 const dx=actor.strideX??p.dx,dy=actor.strideY??p.dy;
 return {x:p.x/150,y:p.y/150,
  shiftX:actor.rehearsal?(p.mx+t*dx-p.x)/150:0,
  shiftY:actor.rehearsal?(p.my+t*dy-p.y)/150:0};
}
export function seatPose(actor,d){
 const {pose,time,support}=actor;
 if(!['sit','stand_up','sit_idle'].includes(pose))return null;
 const a=d*Math.PI/4,back=support.back;
 const [fps,frames]=actor.atlas.clips[pose];
 const phase=pose==='sit_idle'?1:pose==='sit'?time*fps/2:(frames[d].length-time*fps)/2;
 return {x:Math.sin(a)*back,y:-Math.cos(a)*back*S,height:support.seat,alpha:Math.min(1,Math.max(0,phase))};
}
