import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {AnimationMixer,Box3,Vector3} from 'three';
window.verify=async bytes=>{
 const data=Uint8Array.from(atob(bytes),v=>v.charCodeAt(0));
 const {scene,animations}=await new GLTFLoader().parseAsync(data.buffer,'');
 scene.traverse(o=>{if(o.isMesh&&!o.material.map?.image)throw Error("GLB de Refrato sem textura")});
 const mix=new AnimationMixer(scene),box=new Box3(),size=new Vector3();
 const poses=[];
 for(const clip of animations){
  mix.stopAllAction();mix.clipAction(clip).play();
  const samples=[];
  for(const u of [0,.25,.5,.75]){
   mix.setTime(clip.duration*u);scene.updateMatrixWorld(true);
   box.setFromObject(scene,true);box.getSize(size);
   if(![...size].every(Number.isFinite)||size.y<1.3||size.y>2.2)throw Error(clip.name+' • escala inválida');
   samples.push(size.z);
  }
  poses.push([clip.name,Math.max(...samples)-Math.min(...samples)]);
 }
 mix.stopAllAction();
 return poses;
};
