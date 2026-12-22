import {slots,tailorUV,wardrobe} from './wardrobe.js';
import {bareHead,bootSurface,trousers,handGeometry} from './surfaces.js';
import * as T from 'three';
import {axio,projectInfo} from './contract.js';

// Assisted calibration of the original four-view board. Stations are measured
// in pixels. Each section is lofted around its own center, never a billboard.
export function reconstruct(sheet,depth=1,height=axio.height){
 const unit=height/(885-142.65);
 const v=(x,y,z)=>new T.Vector3(x,885-y,z).multiplyScalar(unit);
 const root=new T.Group();root.name='Dr_Axio';
 root.userData=projectInfo('Dr. Axio',height,'loft-4v');
 const baked=sheet.cloneNode();const bc=baked.getContext('2d');bc.drawImage(sheet,0,0);
 // Bleed the nearest ink into invisible padding so bilinear filtering has no dark fringe.
 const pixels=bc.getImageData(0,0,1536,1024),rgba=pixels.data;
 const queue=new Int32Array(1536*1024);let begin=0,last=0;
 for(let i=0;i<queue.length;i++)if(rgba[i*4+3]>128){rgba[i*4+3]=255;queue[last++]=i}
 while(begin<last){
  const i=queue[begin++];
  for(const j of [i-1,i+1,i-1536,i+1536])if(rgba[j*4+3]<=128){
   for(let c=0;c<4;c++)rgba[j*4+c]=rgba[i*4+c];
   queue[last++]=j;
  }
 }
 bc.putImageData(pixels,0,0);
 const map=new T.CanvasTexture(baked);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const ink=new T.MeshStandardMaterial({name:'Tinta_HQ',map,roughness:.77,metalness:.025,side:T.DoubleSide});
 const steel=new T.MeshStandardMaterial({name:'Grafite',color:0x22212a,metalness:.42,roughness:.42});
 const face=bareHead(rgba),leather=bootSurface(),cloth=trousers(rgba);
 const hands=new T.MeshStandardMaterial({name:'Pele_maos',vertexColors:true,roughness:.78});
 const bones=[],base=[],groups={},coordinates=new WeakMap(),patches=new Map();
 function bone(name,parent,x,y,z){
  const b=new T.Bone();b.name=name;
  const pos=v(x,y,z);b.position.copy(pos);if(parent!=null)b.position.sub(base[parent]);
  (parent==null?root:bones[parent]).add(b);base.push(pos);return bones.push(b)-1;
 }
 const hip=bone('Pelvis',null,0,597,0),spine=bone('Coluna',hip,0,540,0);
 const skull=bone('Cabeca',spine,0,362,0);
 const tail=[bone('Cauda_01',hip,0,615,-40)];
 tail.push(bone('Cauda_02',tail[0],37,677,-115));
 tail.push(bone('Cauda_03',tail[1],103,742,-164));
 tail.push(bone('Cauda_04',tail[2],121,799,-128));
 const chains={};
 for(const sign of [-1,1]){
  const s=sign<0?'D':'E';
  const shoulder=bone('Braco_'+s,spine,sign*89,414,0);
  const elbow=bone('Cotovelo_'+s,shoulder,sign*107,506,2);
  const wrist=bone('Mao_'+s,elbow,sign*124,597,4);
  const thigh=bone('Coxa_'+s,hip,sign*42,612,0);
  const knee=bone('Joelho_'+s,thigh,sign*50,710,7);
  const ankle=bone('Tornozelo_'+s,knee,sign*54,820,0);
  chains[sign]={s,shoulder,elbow,wrist,thigh,knee,ankle};
 }
 root.updateMatrixWorld(true);
 const mask=sheet.getContext('2d').getImageData(0,0,1536,1024).data;
 // Intersect both profile silhouettes at torso stations. Exclude the tail.
 function radius(y,guess){
  if(y<375||y>560)return guess;
  const extents=[[830,995],[1280,1440]].map(([lo,hi])=>{
   const filled=x=>mask[(1536*y+x)*4+3]>150;
   while(lo<hi&&!filled(lo))lo++;
   while(hi>lo&&!filled(hi))hi--;
   return (hi-lo)*.5;
  });
  return T.MathUtils.clamp((extents[0]+extents[1])/2,guess*.85,guess*1.1);
 }
 let skeleton;
 function part(label,name,geo,material){
  const m=new T.SkinnedMesh(geo,material);m.name=name;m.frustumCulled=false;
  root.add(m);(groups[label]??=[]).push(m);
  return m;
 }
 function skin(g,weights){
  const indices=[],values=[];
  for(const [b,c=b,w=0] of weights){indices.push(w===1?0:b,w===0?0:c,0,0);values.push(1-w,w,0,0)}
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(values,4));
 }
 // Ring normals are averaged before splitting seams for planar UV projections.
 function loft(label,name,rows,n,make,uvw,weight,material=ink){
  const pts=[],faces=[],uv=[],weights=[],fit=[],applique=[],slot=slots.indexOf(label);
  for(let i=0;i<rows.length;i++)for(let j=0;j<n;j++){
   const a=2*Math.PI*j/n;
   pts.push(make(rows[i],Math.sin(a),Math.cos(a),i));
   if(i){
    const A=(i-1)*n+j,B=(i-1)*n+(j+1)%n;
    faces.push([A,A+n,B],[B,A+n,B+n]);
   }
  }
  const end=pts.length-n;
  for(let j=1;j<n-1;j++)faces.push([0,j,j+1],[end,end+j+1,end+j]);
  const tmp=new T.BufferGeometry().setFromPoints(pts);tmp.setIndex(faces.flat());tmp.computeVertexNormals();
  const pos=[],normals=[],index=[],lut=new Map();
  for(const tri of faces){
   const a=tri.reduce((sum,i)=>sum+Math.cos(i%n*2*Math.PI/n),0);
   const front=a>=0;
   const lateral=name.startsWith("Manga")&&Math.abs(a)<1.55;
   const sector=lateral?2:Number(front);
   for(const id of tri){
    const key=id*3+sector;
    if(!lut.has(key)){
     lut.set(key,weights.length);const p=pts[id],r=Math.floor(id/n);
     const x=p.x/unit,y=885-p.y/unit,z=p.z/unit;
     let [u,t]=uvw(x,y,z,front,r,id%n);
     if(lateral){
      u=(y<456?1319:1328)+z/depth*.61;
      t=Math.min(y,596);
     }
     uv.push(u/material.map.image.width,1-t/material.map.image.height);
     if(slot>=0)fit.push(...tailorUV(slot,id%n,n,sector,(y-rows[0][0])/(rows.at(-1)[0]-rows[0][0])));
     if(slot>=0)applique.push(.5+.48*Math.sin(id%n*2*Math.PI/n),1-(y-rows[0][0])/(rows.at(-1)[0]-rows[0][0]));
     pos.push(p.x,p.y,p.z);
     const nor=tmp.attributes.normal;normals.push(nor.getX(id),nor.getY(id),nor.getZ(id));
     weights.push(weight(y,r));
    }
    index.push(lut.get(key));
   }
  }
  tmp.dispose();
  const g=new T.BufferGeometry();g.setIndex(index);
  for(const [k,a,n] of [['position',pos,3],['normal',normals,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));
  skin(g,weights);const mesh=part(label,name,g,material);
  if(slot>=0){coordinates.set(mesh,new Float32Array(fit));patches.set(mesh,new Float32Array(applique))}
 }
 const mix=(y,b,c,center,span=16)=>[b,c,T.MathUtils.smoothstep(y,center-span,center+span)];
 const fb=(x,y,z,f)=>[f?200+x:590-x,y];
 function rings(label,name,rows,n,binding,project=fb,material=ink){
  loft(label,name,rows,n,([y,cx,rx,rz,cz=0],s,c)=>v(cx+rx*s,y,(cz+(name==='Tronco'?radius(y,rz):rz)*c)*depth),project,binding,material);
 }
 // Keep UVs inside the illustrated edge even at the grazing angles.
 rings('Cabeça','Cranio',[
  [219,0,5,8],[223,0,28,30],[230,0,46,48],[241,0,63,62],[256,0,75,72],
  [274,0,84,80],[294,0,87,84,1],[311,0,87,88,5],[324,0,82,84,8],
  [338,0,70,73,8],[349,0,57,58,5],[359,0,36,36,1],[364,0,14,18]
 ],64,()=>[skull],(x,y,z,f)=>[(f?128:384)+x,y-164],face);
 // Each branchial fan has an independent anchor, curved axis and tapered volume.
 for(const sign of [-1,1]){
  const paths=[
   [[47,242,14],[67,221,18],[80,190,19],[91,165,14],[110,144,2]],
   [[69,282,13],[98,270,18],[123,247,20],[147,222,15],[171,212,2]],
   [[72,306,13],[99,314,19],[124,315,21],[152,309,14],[173,311,2]]
  ];
  for(const [j,path] of paths.entries()){
   const name='Branquia_'+chains[sign].s+'_'+(j+1);
   const b=bone(name,skull,sign*path[0][0],path[0][1],-15);
   loft('Brânquias',name+'_HQ',path,16,([x,y,r],s,c,i)=>{
    const l=path[Math.max(i-1,0)],h=path[Math.min(path.length-1,i+1)];
    const a=Math.atan2(h[1]-l[1],h[0]-l[0]);
    return v(sign*(x-r*s*Math.sin(a)),y+r*s*Math.cos(a),(-18-i*(j===0?27:36)+r*.78*c)*depth);
   },(x,y,z,f)=>fb(x,y,z,f),(_,i)=>[skull,b,Math.min(1,i*.65)]);
  }
 }
 // The complete skeleton includes six independently weighted gills.
 root.updateMatrixWorld(true);skeleton=new T.Skeleton(bones);
 rings('Uniforme','Tronco',[
  [351,0,31,30],[361,0,47,47],[378,0,50,49],[391,0,77,56],[408,0,91,64],
  [433,0,78,64],[470,0,63,58],[515,0,55,52],[538,0,60,53],[557,0,68,57],
  [581,0,74,60],[610,0,75,57],[621,0,58,49],[629,0,23,32]
 ],48,y=>mix(y,spine,hip,541,49),(x,y,z,f)=>fb(x*.965,!f?Math.min(y,594):Math.min(y,619),z,f));
 for(const sign of [-1,1]){
  const {s,shoulder,elbow,wrist,thigh,knee,ankle}=chains[sign];
  const side=rows=>rows.map(([y,x,...rest])=>[y,x*sign,...rest]);
  rings('Braços','Manga_'+s,side([
   [383,79,9,15],[392,82,22,30],[410,89,30,35],[433,96,23,33],[454,98,18,25],
   [483,104,21,24],[506,108,20,22],[518,110,21,25],[552,116,17,20],[575,119,19,22],
   [595,124,18,19,3],[600,124,16,17,3]
  ]),24,y=>y<556?mix(y,shoulder,elbow,506):[elbow],
   (x,y,z,f)=>fb(x*.963,Math.min(y,595),z,f));
  const hand=handGeometry(sign,v,depth);
  skin(hand,Array.from({length:hand.attributes.position.count},()=>[wrist]));
  part('Mãos','Palma_e_dedos_'+s,hand,hands);
  const thighRows=side([
   [572,44,24,33],[601,43,37,48],[628,44,37,45],[660,46,34,41],[691,50,31,39,6],
   [710,50,33,43,8],[734,52,32,37,4],[751,53,35,38],[767,54,31,34],[771,54,28,32]
  ]);
  // Use a local panel for each leg. In the rear view the tail occludes
  // the trousers, so continue the clean cloth instead of sampling it.
  rings('Pernas','Perna_'+s,thighRows,32,y=>mix(y,thigh,knee,711,21),
   (x,y,z,f,r,j)=>[(f?128:384)+sign*Math.sin(j*Math.PI/16)*112,y-548],cloth);
  // Horizontal cross sections in foot space. The ankle stays on the leg
  // axis, the toe extends forward and turns outwards. No frontal shoe UV.
  const boot=[
   [757,32,37,0],[762,35,39,0],[768,35,39,0],[773,31,34,0],[798,26,29,0],
   [817,24,26,1],[822,28,31,1],[832,28,34,4],[840,30,42,11],
   [846,32,55,22],[853,34,61,27],[862,36,65,29],[870,36,65,29],
   [874,37,66,29],[882,37,66,29],[885,35,64,29]
  ];
  loft('Botas','Bota_'+s,boot,32,([y,w,l,offset],sn,cs)=>{
   const az=sign*.26,dx=w*sn,forward=(offset+l*cs)*depth;
   return v(sign*54+dx*Math.cos(az)+forward*Math.sin(az),y,forward*Math.cos(az)-dx*Math.sin(az));
  },(x,y,z,f,r,j)=>[8+Math.min(j,32-j)*15,(y-757)*4],
    y=>mix(y,knee,ankle,816,15),leather);
 }
 // Caudal sections follow measured front / profile offsets. The two ends
 // of each transverse axis carry opposite UVs of the same profile.
 const spinePath=[[0,605,-39,28],[8,626,-81,37],[33,654,-118,43],[67,686,-146,44],
  [98,718,-161,41],[116,749,-165,35],[124,776,-158,27],[118,801,-144,20],
  [103,823,-121,13],[86,837,-98,5],[78,841,-88,1]];
 const curve=new T.CatmullRomCurve3(spinePath.map(([x,y,z])=>v(x,y,z*depth)));
 const samples=3;
 const centers=curve.getPoints((spinePath.length-1)*samples);
 function between(rows,idx,col){
  const u=idx/samples,k=Math.floor(u);
  return T.MathUtils.lerp(rows[k][col],rows[Math.min(rows.length-1,k+1)][col],u-k);
 }
 const sides=[];
 for(const [i,p] of centers.entries()){
  const tangent=centers[Math.min(i+1,centers.length-1)].clone().sub(centers[Math.max(0,i-1)]).normalize();
  const first=(i?sides[i-1][0]:new T.Vector3(1,0,0)).clone();
  const second=first.clone().cross(tangent).normalize();
  sides.push([tangent.clone().cross(second).normalize(),second]);
 }
 loft('Cauda','Cauda_preensil',centers,24,(center,s,c,i)=>{const r=between(spinePath,i,3);return center.clone()
   .addScaledVector(sides[i][0],r*s*unit).addScaledVector(sides[i][1],r*c*unit)},
  (x,y,z,f,i,j)=>{
   const refs=[[1294,615,7],[1270,635,17],[1248,664,29],[1229,699,30],[1218,734,24],
   [1219,765,23],[1230,793,14],[1249,814,10],[1265,831,5],[1280,842,2],[1285,846,1]];const ref=[0,1,2].map(k=>between(refs,i,k));
   return [ref[0]+ref[2]*Math.sin(j/24*2*Math.PI),ref[1]];
  },(y,i)=>{const t=Math.min(3,i/(2.75*samples)),k=Math.floor(t);return [tail[k],tail[Math.min(3,k+1)],t-k]});
 const attach=(g,name)=>{g.deleteAttribute("uv");skin(g,Array.from({length:g.attributes.position.count},()=>[skull]));part('Óculos',name,g,steel)};
 for(const sign of [-1,1]){
  const r=new T.TorusGeometry(31.3*unit,2.5*unit,8,48);
  // The rim is a rigid tilted circle, separated from the face. Preserve
  // the bridge and both hinges when the cranial depth changes.
  const tilt=.49,cz=79*depth+5;
  r.rotateY(sign*tilt);
  r.translate(sign*51*unit,(885-292)*unit,cz*unit);
  const arm=new T.TubeGeometry(new T.CatmullRomCurve3([v(sign*78,287,cz-14),
   v(sign*90,277,54*depth),v(sign*92,281,8*depth),v(sign*87,296,-18*depth)]),12,1.7*unit,7);
  attach(arm,'Haste_'+chains[sign].s);
  attach(r,'Aro_'+chains[sign].s);
 }
 const bridge=new T.TubeGeometry(new T.CatmullRomCurve3([v(-22,292,79*depth+20),v(0,285,87*depth+19),v(22,292,79*depth+20)]),12,2*unit,8);
 attach(bridge,'Ponte');
 root.updateMatrixWorld(true);
 for([group,meshes] of Object.entries(groups))for(const mesh of meshes){
  mesh.userData.component=group;mesh.bind(skeleton);
 }
 // Map keyframes by stable node names so Blender and GLB consumers can replay the test.
 const tracks=[];
 const rotate=(id,axis,amplitude,offset=0)=>{
  const times=[],values=[];
  for(let i=0;i<=16;i++){
   times.push(i/4);
   const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(...axis),amplitude*Math.sin(i*Math.PI/8+offset));
   values.push(...q.toArray());
  }
  tracks.push(new T.QuaternionKeyframeTrack(bones[id].name+'.quaternion',times,values));
 };
 rotate(skull,[0,1,0],.155);rotate(spine,[1,0,0],.022);
 tail.forEach((b,i)=>rotate(b,[0,1,0],.13,i*-.48));
 for(const [i,b] of bones.entries())if(b.name.startsWith('Branquia'))rotate(i,[1,0,0],.08,i*.43);
 for(const s of [-1,1])rotate(chains[s].shoulder,[0,0,1],s*.032);
 const clip=new T.AnimationClip('Respiracao_e_cauda',4,tracks);
 return {root,groups,clip,bones,patches,wardrobe:wardrobe(groups,coordinates)};
}
