import {refine} from './refine.js';
import * as T from 'three';
import {makeModel,clamp} from '../hq/mesh.js';
import {anatomy,curve} from '../hq/contours.js';
import {models} from '../hq/catalog.js';
import {animate,cycles} from '../hq/kinetics.js';
import {cut} from '../volume.js';
import {projectInfo} from '../contract.js';

// All sections are measured in 1/500 of the standing drawing.
// Isolated limbs must be visible in the frontal reference.
function runs(p,y){
 const out=[],r=Math.min(p.cv.height-1,Math.round(y*p.cv.height/500)),s=500/p.cv.height;
 let start=-1;
 for(let i=0;i<=p.cv.width;i++){
  if(i<p.cv.width&&p.pixels[4*(r*p.cv.width+i)+3]>155){if(start<0)start=i}
  else if(start>=0){
   if((i-start)*s>3)out.push([start*s-p.w/2,i*s-p.w/2]);
   start=-1;
  }
 }
 return out;
}
const mid=a=>(a[0]+a[1])/2;
const radius=a=>(a[1]-a[0])/2;
const smooth=v=>{const t=clamp(v);return t*t*(3-2*t)};
const noFit='Use um humanoide de corpo inteiro em pé, braços afastados e pernas visíveis. Para capas, asas ou saia, mantenha o volume livre.';
function infer(front,side,rear){
 if(front.w>305||front.w<95||side.w>220||side.w<45||Math.abs(front.w-rear.w)>60)throw Error(noFit);
 const split=[],feet=[];
 for(let y=126;y<302;y+=3){
  const row=runs(front,y);
  if(row.length===3&&radius(row[1])>20&&Math.abs(mid(row[1]))<17)split.push([y,...row]);
 }
 for(let y=306;y<=489;y+=4){
  const row=runs(front,y);
  if(row.length===2&&row[0][1]<9&&row[1][0]>-9)feet.push([y,...row]);
 }
 if(split.length<10||feet.length<22||split.at(-1)[0]<226)throw Error(noFit);
 const neck=Array.from({length:42},(_,i)=>66+i).reduce((a,y)=>{
  const b=front.span(y),c=front.span(a);
  return b&&(!c||radius(b)<radius(c))?y:a;
 },82);
 const x=mid(split[Math.floor(split.length/2)][2]);
 const end=Math.min(292,split.at(-1)[0]+3);
 const extent=(y,p=front)=>p.span(y)||[-12,12];
 const shoulder=clamp(radius(extent(neck+32)),39,85);
 const width=clamp(radius(split[0][2]),25,shoulder*.84);
 const arms=[neck+17,width*.78,shoulder],legs=[221,0,width*1.09,249,1,width*1.12],body=[neck,Math.min(21,radius(extent(neck))),neck+24,shoulder*.71];
 function sides(tab,y,l,r){
  const low=Math.max(.2,((x-l[1])+(r[0]-x))/2);
  tab.push(y,low,Math.max(low+4,(r[1]-l[0])/2));
 }
 for(const [y,l,c,r] of split){
  if(y>arms.at(-3)+6)sides(arms,y,l,r);
  if(y>body.at(-2)+8&&y<239)body.push(y,radius(c)+1);
 }
 if(arms.length<9)throw Error(noFit);
 arms.push(end+2,arms.at(-2)+1,arms.at(-1));
 body.push(252,clamp(radius(extent(314))*1.07,29,55));
 for(const [y,l,r] of feet)if(y>legs.at(-3)+6)sides(legs,y,l,r);
 legs.push(493,legs.at(-2),legs.at(-1));
 return {id:'custom',face:[x,0,0,0,0,25],back:mid(extent(164,rear)),arms,legs,body};
}
function fit(front,side,rear,preset){
 const cfg=preset||infer(front,side,rear);
 if(preset&&cfg.id!=='refrato')return {cfg,shape:anatomy(cfg.id,cfg)};
 const base=anatomy(preset?cfg.id:'nexus',cfg);
 // A side profile contains a single merged silhouette at the hip. Sample
 // robust neighbourhoods, never expand the thigh to include a hanging hand.
 const profile=[];
 for(let y=2;y<500;y+=3){
  const a=side.span(y);
  if(a)profile.push(y,...a);
 }
 if(profile.length<350)throw Error('Perfil incompleto. Confira o recorte de corpo inteiro.');
 const edges=y=>[curve(profile,y,3,1),curve(profile,y,3,2)];
 const axis=mid(edges(200)),face=mid(edges(53)),neck=cfg.body[0];
 const shape={...base,hip:axis,face,
  torso(y,w){
   const [l,r]=edges(y),[a,b]=base.torso(y,w);
   const k=smooth((y-neck)/28)*(1-smooth((y-185)/63))*.72;
   return [a+k*(clamp(l-axis,-48,-12)-a),b+k*(clamp(r-axis,12,48)-b)];
  },
  limb(key,y,r){
   const old=base.limb(key,y,r);
   if(key==='arm'){
    const k=smooth((y-cfg.arms[0])/45);
    const z=curve([cfg.arms[0],-1,171,-11,224,-3,cfg.arms.at(-3),14],y);
    return [z,Math.min(22,r*(1.1+.13*k)),preset?old[2]:axis+z];
   }
   const a=edges(y),k=.94*smooth((y-283)/40);
   const z=clamp(mid(a)-axis,-26,38),d=clamp(radius(a),8,y>456?48:34);
   return [old[0]+k*(z-old[0]),old[1]+k*(d-old[1]),mid(a)];
  }
 };
 if(!preset){
  shape.start=5;shape.end=neck+7;
  shape.skull=y=>{
   const a=edges(y),row=front.span(y)||[-5,5];
   const z=mid(a)-axis,d=clamp(radius(a),3,43);
   return [clamp(radius(row),3,39),z-d,z+d,axis];
  };
 }
 return {cfg,shape};
}
function clips(m,unit){
 const list=[];
 m.pivot.name='Apoio';
 for(const [key,label,time] of cycles.filter(([k])=>['idle','wave','walk','run'].includes(k))){
  const samples=m.bones.map(()=>[]),offset=[],times=[],n=Math.ceil(time*24);
  for(let i=0;i<=n;i++){
   const t=i/n;
   animate(m,key,t,t*time,time/n,{reset:i===0,blinking:false});
   times.push(t*time);offset.push(...m.pivot.position.clone().multiplyScalar(unit).toArray());
   m.bones.forEach((b,j)=>samples[j].push(...b.quaternion.toArray()));
  }
  // Loop closure, including secondary movement, with a short ease-out.
  const close=(a,stride)=>{
   for(let i=n-4;i<=n;i++)for(let j=0;j<stride;j++)a[i*stride+j]+=smooth((i-n+4)/4)*(a[j]-a[i*stride+j]);
  };
  const tracks=m.bones.map((b,j)=>{
   const a=samples[j];close(a,4);
   for(let i=n-4;i<=n;i++)new T.Quaternion().fromArray(a,i*4).normalize().toArray(a,i*4);
   return new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,a);
  });
  close(offset,3);tracks.push(new T.VectorKeyframeTrack('Apoio.position',times,offset));
  list.push(new T.AnimationClip(label,time,tracks));
 }
 return list;
}
export function rigged(images,s){
 if(!images[0]||!images[1]||!images[2])throw Error('Inclua frente, costas e perfil direito.');
 const id=Object.hasOwn(models,s.sourceId)?s.sourceId:'custom';
 const [f,b,p]=id==='custom'?images.map(x=>cut(x,s.tol)):images;
 const m=makeModel([f,p,b],id,fit);
 refine(m);
 const groups={},head=m.meshes.find(o=>o.name==='Cabeça');
 // Vertices, joint translations and clip offsets share metre units.
 const bb=new T.Box3();
 for(const mesh of m.meshes){
  mesh.geometry.computeBoundingBox();bb.union(mesh.geometry.boundingBox);
 }
 const unit=s.scale/100/(bb.max.y-bb.min.y),depth=s.depth/100;
 const anim=clips(m,unit);
 m.pivot.position.set(0,0,0);
 for(const bone of m.bones){
  bone.quaternion.identity();bone.position.multiplyScalar(unit);bone.position.z*=depth;
 }
 m.bones[0].position.y-=unit*bb.min.y;
 for(const mesh of m.meshes){
  const g=mesh.geometry;
  g.deleteAttribute('profileUV');
  if(mesh===head)mesh.material.onBeforeCompile=()=>{};
  g.translate(0,-bb.min.y,0);g.scale(unit,unit,depth*unit);
  const name=mesh.name;
  (groups[name]??=[]).push(mesh);
  if(name.startsWith('Chifre')){mesh.material.roughness=.48;mesh.material.metalness=.16}
  m.root.add(mesh);
 }
 m.root.updateMatrixWorld(true);
 const sk=m.meshes[0].skeleton;sk.calculateInverses();
 for(const mesh of m.meshes)mesh.bind(sk,new T.Matrix4());
 m.root.name='NAMES';
 m.root.userData=projectInfo(s.actorName||'Humanoide',s.scale/100,'articulado-3v');
 return {root:m.root,bones:m.bones,groups,clips:anim,clip:anim[0],release:m.dispose,issues:m.checks.flatMap(x=>[...x])};
}
