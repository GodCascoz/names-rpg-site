import * as T from 'three';
import {paintAtlas} from './tailoring.js';

export const slots=['Uniforme','Braços','Pernas','Botas'];
export const cuts=['Original','Abissal','Órbita','Vigília'];
export const palettes=[
 ['#172433','#edf1ef','#ffbc60'],
 ['#10283b','#08777e','#f9c463'],
 ['#252239','#f7eadb','#e3364c'],
 ['#171530','#6343a4','#54fbdc'],
 ['#221d28','#97253f','#ffca6a'],
 ['#132244','#345cc3','#e6ffff'],
 ['#251d24','#cf552b','#ffefac'],
 ['#192930','#43705c','#d8ee86']
];
export function suit(id=0){
 return {version:1,parts:[id,id,id,id],colors:palettes[id].slice()};
}
export function readSuit(raw){
 if(!raw||raw.version!==1||!Array.isArray(raw.parts)||raw.parts.length!==4||
  !raw.parts.every(id=>Number.isInteger(id)&&id>=0&&id<cuts.length)||
  !Array.isArray(raw.colors)||raw.colors.length!==3||
  !raw.colors.every(c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c)))return suit();
 return {version:1,parts:raw.parts.slice(),colors:raw.colors.slice()};
}
export function generate(old,random=Math.random){
 const pick=a=>a[Math.floor(random()*a.length)];
 const other=id=>pick([1,2,3].filter(i=>i!==id));
 const top=other(old.parts[0]),legs=random()<.55?top:other(top);
 const colors=pick(palettes.slice(1).filter(a=>a.join()!==old.colors.join()));
 return {version:1,parts:[top,random()<.62?top:other(top),legs,random()<.7?legs:other(legs)],colors:colors.slice()};
}
// Atlas rectangles in pixels. Leave padding for linear filtering.
export const panels=[[0,0,1024,512],[0,512,512,256],[0,768,512,256],[512,512,512,512]];
// Parameterize using section and azimuth in bind space. One seam per panel,
// reusing the existing split between the front and the side/back projection.
export function tailorUV(slot,j,n,sector,v){
 const [x,y,w,h]=panels[slot],s=j/n;
 let u=s+.25;
 if(slot===1){
  if(j>20||j===20&&sector===1)u=(j-20)/16;
  else if(j>=12)u=.75+(j-12)/32;
 }else if(u>1||u===1&&sector===1)u-=1;
 return [(x+5+u*(w-10))/1024,1-(y+5+v*(h-10))/1024];
}
export function wardrobe(groups,coordinates){
 const garments=slots.flatMap((label,slot)=>groups[label].map(mesh=>({
  mesh,slot,uv:mesh.geometry.attributes.uv.array.slice(),original:mesh.material
 })));
 let cloth=null,stamp='';
 function apply(look){
  if(look.parts.some(Boolean)){
   if(!cloth){
    const cv=document.createElement('canvas');cv.width=cv.height=1024;
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    // Opaque fabric only. Keep skin, hair, face and the original atlas lossless.
    map.userData.mimeType="image/jpeg";
    cloth=new T.MeshStandardMaterial({name:'Traje_Axio',map,roughness:.62,metalness:.09,side:T.DoubleSide});
   }
   const key=JSON.stringify(look);
   if(stamp!==key){
    paintAtlas(cloth.map.image.getContext('2d'),panels,look);cloth.map.needsUpdate=true;stamp=key;
   }
  }
  for(const {mesh,slot,original,uv} of garments){
   const active=look.parts[slot]!==0;
   const material=active?cloth:original;
   if(mesh.material===material)continue;
   const attr=mesh.geometry.attributes.uv;
   attr.array.set(active?coordinates.get(mesh):uv);attr.needsUpdate=true;
   mesh.material=material;
  }
 }
 return {apply,dispose(){
  apply(suit());cloth?.map.dispose();cloth?.dispose();
 }};
}
