import * as T from 'three';
import {vec} from './mesh.js';
import {curve} from './contours.js';
// Curved, tapered tubes. Each centreline also holds the sampling path in
// the frontal drawing. Keep skull curvature independent from these details.
export function ornaments({cfg,register,meshData,head,front}){
 const id=cfg.id;
 function sweep(title,s,path,factor=.82,shift=0){
  const data=meshData(),n=(path.length-1)*6,m=12;
  const track=new T.CatmullRomCurve3(path.map(([x,y,z])=>vec(s*x,y,z)));
  const frames=track.computeFrenetFrames(n,false);
  const radii=path.flatMap((p,i)=>[i/(path.length-1),p[3]]);
  for(let i=0;i<=n;i++){
   const t=i/n,p=track.getPointAt(t),r=curve(radii,t);
   const a=frames.normals[i],b=frames.binormals[i];
   for(let j=0;j<=m;j++){
    const u=j*2*Math.PI/m;
    const v=p.clone().addScaledVector(a,r*Math.cos(u)).addScaledVector(b,r*Math.sin(u));
    const uv=front.uv(shift+p.x+(v.x-p.x)*factor,493-p.y-(v.y-p.y)*factor);
    data.point(v,uv,[head]);
   }
  }
  data.faces(n+1,m);
  const wire=title.startsWith('Antena');
  register(title,data,front,wire?{map:null,color:id==='bee'?0xaa6a28:0x822b49,alphaTest:0}:{});
 }
 if(id==='refrato'){
  sweep('Chifre do visor',-1,[[12,50,23,6],[25,39,16,9],[31,28,6,7],[31,15,-4,4.4],[37,9,-14,2.3],[43,7,-20,.4]],.72);
 }
 for(const s of [-1,1]){
  if(id==='madona'){
   sweep('Coroa',s,[[17,72,20,7],[23,56,22,10],[29,46,16,8],[34,37,9,4],[38,34,6,.5]],.8);
   sweep('Antena',s,[[9,55,21,2.5],[15,34,16,2.2],[24,21,9,1.9],[33,13,0,1.35],[41,9,-9,.9]],.6);
   sweep('Antena lateral',s,[[22,53,17,2.8],[36,34,9,2.3],[54,25,2,1.9],[60,18,-6,.55]],.6);
   sweep('Mecha',s,[[19,63,-14,10],[32,80,-17,11],[31,95,-22,10],[36,108,-26,8],[29,119,-32,1]],.75);
  }
  if(id==='axio'){
   const fans=[
    [[32,73,-10,10],[47,62,-24,12],[54,39,-45,13],[62,20,-62,9],[74,10,-77,1]],
    [[48,92,-11,11],[64,86,-29,13],[86,68,-56,12],[100,60,-77,7],[112,59,-95,1]],
    [[46,111,-12,10],[66,115,-30,11],[86,113,-55,10],[101,115,-82,7],[112,116,-97,1]]
   ];
   for(const fan of fans)sweep('Brânquia',s,fan,.83);
  }
  if(id==='humana')sweep('Chifre',s,[[21,53,20,7],[37,43,16,8],[51,34,7,6],[55,21,-3,3.5],[56,8,-10,.7]],.78);
  if(id==='bee')sweep('Antena',s,[[19,61,15,2.4],[25,37,17,1.8],[30,12,20,.65]],.66);
  if(id==='nebula')sweep('Cristal',s,[[15,55,17,4],[22,45,17,7],[36,36,10,6],[46,27,0,4],[49,17,-10,.55]],.73,11);
 }
}
