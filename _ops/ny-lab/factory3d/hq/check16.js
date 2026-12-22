import {cycles,animate,yaw,bearings} from './kinetics.js';
import {forms} from './effects.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import * as T from 'three';
const tick=()=>new Promise(ok=>setTimeout(ok,0));
export function coverage(ctx){
 const w=ctx.canvas.width,h=ctx.canvas.height;
 const p=ctx.getImageData(0,0,w,h).data;
 let inside=0,edge=0;
 for(let i=0;i<h;i+=3)for(let j=0;j<w;j+=3){
  if(p[(i*w+j)*4+3]>44){
   inside++;
   if(i<3||j<3||j>w-4||i>h-4)edge++;
  }
 }
 return {inside,edge};
}
export function validMesh(m){
 for(const faults of m.checks)if(faults.size)return [...faults].join(' ');
 for(const mesh of m.meshes){
  const a=mesh.geometry.attributes;
  if(!a.position.count||!a.position.array.every(Number.isFinite)||!a.uv.array.every(Number.isFinite))return 'Malha inválida. Confira o molde e o recorte.';
  const w=a.skinWeight,j=a.skinIndex;
  if(!w||!j||w.count!==a.position.count||j.count!==w.count)return 'Rig incompleto. Confira o molde.';
  for(let i=0;i<w.count;i++){
   const x=w.getX(i),y=w.getY(i);
   if(!Number.isFinite(x+y)||Math.min(x,y)<0||Math.abs(x+y-1)>.001||Math.max(j.getX(i),j.getY(i))>=m.bones.length)
    return 'Pesos inconsistentes. Reabra o modelo.';
  }
 }
 return '';
}
export async function validate(studio,settings,report,token){
 const before=studio.resolution(Math.min(studio.layer.canvas.width,400));
 try{return await checks(studio,settings,report,token)}
 finally{studio.resolution(before)}
}
async function checks(studio,settings,report,token){
 const m=studio.model,errors=new Set(),mats=Object.keys(forms);
 const mesh=validMesh(m);if(mesh)return {errors:[mesh],count:0};
 let count=0;const total=cycles.length+16+mats.length;
 const update=async(label)=>{
  report(++count/total,label);
  if(token.aborted)throw Error('Teste interrompido.');
  await tick();
 };
 const inspect=(opt,label)=>{
  const stats=studio.render({...settings,mult:1,zoom:1,cm:175,pitch:6,reset:true,decor:false,talk:false,...opt});
  const extent=coverage(studio.layer);
  if(extent.inside<200||!stats.triangles)errors.add(label+' sem silhueta. Revise as três vistas.');
  if(extent.edge>2)errors.add(label+' com corte no quadro. Reveja as extremidades e o molde.');
 };
 for(const [key,label,duration] of cycles){
  let prev=null;
  const poses=new Set();
  for(let i=0;i<=30;i++){
   const p=i/30,state=animate(m,key,p,p*duration,duration/30,{reset:!i});
   if(!m.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)))errors.add(label+' com posição inválida. Restaure o molde.');
   if(key==='walk'&&m.cfg.legs&&Math.abs(state.level+state.lowest)>4)errors.add('Apoio irregular na caminhada. Confira os pés.');
   if(m.append.chain.some(a=>!Number.isFinite(a.pos)||Math.abs(a.pos)>1.55))errors.add('Apêndice fora dos limites. Confira as ancoragens.');
   if(key==='fly'||key==='idle'||key==='walk'){
    const varying=m.append.chain.filter(a=>a.group==='tail'||a.group==='wing');
    poses.add(varying.map(a=>a.pos.toFixed(4)).join(','));
   }
   const loc=m.bones.map(b=>b.getWorldPosition(new T.Vector3()));
   if(prev&&loc.some((p,i)=>p.distanceTo(prev[i])>225*m.root.scale.x))errors.add(label+' com salto brusco. Revise as articulações.');
   prev=loc;
  }
  if((m.cfg.wing||m.cfg.tail)&&poses.size>0&&poses.size<4)errors.add(label+' sem dinâmica. Confira o molde de asas ou cauda.');
  inspect({key,u:.62,time:duration*.62,angle:.55,form:'base'},label);
  await update(label);
 }
 for(const mode of ['hq','3d'])for(let i=0;i<8;i++){
  inspect({mode,angle:yaw(i),key:'idle',u:.3,time:1,form:'base'},mode+' '+bearings[i]);
  await update(mode.toUpperCase()+' · '+bearings[i]);
 }
 for(const f of mats){
  inspect({form:f,angle:0,key:'wave',u:.44,time:1},forms[f]);
  await update(forms[f]);
 }
 return {count,errors:[...errors]};
}
// Bake the selected cycle at 24 Hz. World scale is metres in the GLB.
export async function bake(m,[key,label,duration],settings){
 m.root.rotation.y=0;m.root.scale.setScalar(settings.cm/100/486);
 m.root.name='NAMES';m.pivot.name='apoio';
 const times=[],n=Math.ceil(duration*24),samples=m.bones.map(()=>[]),offset=[];
 for(let i=0;i<=n;i++){
  const u=i/n;times.push(u*duration);
  animate(m,key,u,u*duration,duration/n,{reset:i===0,wind:settings.wind,blinking:false});
  offset.push(...m.pivot.position.toArray());
  m.bones.forEach((b,j)=>samples[j].push(...b.quaternion.toArray()));
 }
 const tracks=m.bones.map((b,i)=>new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,samples[i]));
 tracks.push(new T.VectorKeyframeTrack('apoio.position',times,offset));
 const clip=new T.AnimationClip(key,duration,tracks);
 m.bones.forEach(b=>b.quaternion.identity());m.pivot.position.set(0,0,0);m.root.updateMatrixWorld(true);
 // glTF applies global joint matrices to skinned meshes. Keep those nodes at
 // scene level and apply the unit conversion only to the skeleton hierarchy.
 const scene=new T.Scene(),host=m.root.parent;
 scene.add(m.root,...m.meshes);
 try{
  scene.updateMatrixWorld(true);
  const data=await new GLTFExporter().parseAsync(scene,{binary:true,animations:[clip],onlyVisible:true,trs:true});
  return new Blob([data],{type:'model/gltf-binary'});
 }finally{
  m.pivot.add(...m.meshes);host.add(m.root);host.updateMatrixWorld(true);
 }
}
