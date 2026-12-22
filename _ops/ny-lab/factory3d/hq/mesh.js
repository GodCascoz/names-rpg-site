import * as T from 'three';
import {canvas} from './core.js';
import {models} from './catalog.js';
import {appendages} from './plumes.js';
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
export function line(a,y,stride=2,col=1){
 let i=0;while(i+stride<a.length&&a[i+stride]<y)i+=stride;
 if(i+stride>=a.length)return a[i+col];
 const t=clamp((y-a[i])/(a[i+stride]-a[i]));
 return a[i+col]*(1-t)+a[i+stride+col]*t;
}
export const vec=(x,y,z=0)=>new T.Vector3(x,493-y,z);
export function panel(img){
 const w=img.width*500/img.height,cv=canvas(img.width,img.height);
 const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
 const pixels=ctx.getImageData(0,0,cv.width,cv.height).data;
 const a=img.height/500;
 function span(y,l=-w/2,r=w/2){
  const k=clamp(Math.round(y*a),0,cv.height-1)*cv.width,mid=cv.width/2;
  let i=Math.max(0,Math.round(l*a+mid)),j=Math.min(cv.width-1,Math.round(r*a+mid));
  while(i<=j&&pixels[(k+i)*4+3]<130)i++;
  while(j>=i&&pixels[(k+j)*4+3]<130)j--;
  return i<=j?[(i-mid)/a,(j-mid)/a]:null;
 }
 const map=new T.CanvasTexture(cv);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return {cv,map,w,span,ctx,img,uv:(x,y)=>[clamp(.5+x/w,.002,.998),clamp(1-y/500,.002,.998)]};
}
function meshData(){
 const vertices=[],index=[],uv=[],ids=[],weights=[];
 return {
  point(v,coord,[i,j=i,a=0]){
   vertices.push(...v);uv.push(...coord);ids.push(a===1?0:i,a===0?0:j,0,0);weights.push(1-a,a,0,0);
  },
  faces(rows,cols,invert=false){
   const offset=vertices.length/3-(cols+1)*rows;
   for(let r=0;r<rows-1;r++)for(let k=0;k<cols;k++){
    const a=offset+r*(cols+1)+k,b=a+cols+1;
    index.push(...(invert?[a,b,a+1,b,b+1,a+1]:[a,a+1,b,a+1,b+1,b]));
   }
  },
  finish(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));
   g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
   g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();return g;
  }
 };
}
export function makeModel(images,id){
 const cfg=models[id],front=panel(images[0]),side=panel(images[1]),rear=panel(images[2]);
 const [x,eye,mouth,eyeX,eyeW,depth]=cfg.face,back=cfg.back??-x;
 const root=new T.Group(),pivot=new T.Group();root.add(pivot);
 const nodes={},bones=[],base=[],meshes=[],materials=[];
 function bone(name,parent,px,y,z=0){
  const b=new T.Bone(),pos=vec(px,y,z);
  b.name=name;b.position.copy(pos);
  if(parent!=null)b.position.sub(base[parent]);
  (parent==null?pivot:bones[parent]).add(b);
  nodes[name]=b;base.push(pos);bones.push(b);return bones.length-1;
 }
 const hipY=cfg.legs?cfg.legs[0]+12:221;
 const hip=bone('pelvis',null,0,hipY),spine=bone('spine',hip,0,(cfg.body[0]+hipY)/2);
 const neck=cfg.body[0]+1,head=bone('head',spine,0,neck);
 const joints={},steps={};
 for(const s of [-1,1]){
  for(const [key,tab,start] of [['arm',cfg.arms,spine],['leg',cfg.legs,hip]]){
   if(!tab)continue;
   const ys=key==='arm'?[tab[0]+11,tab[0]+(tab.at(-3)-tab[0])*.45,tab.at(-3)-40]:[hipY,Math.max(325,hipY+(491-hipY)*.435),454];
   const ids=[];let parent=start;
   ys.forEach((y,k)=>{
    const u=(line(tab,y,3,1)+line(tab,y,3,2))*.5;
    const px=u*s, z=(key==='arm'?3:0)+(k===1?(key==='arm'?-4:5):0);
    parent=bone(key+s+'_'+k,parent,px,y,z);ids.push(parent);
    if(k===2)joints[key+s]=bones[parent];
   });
   steps[key+s]={ids,ys};
  }
 }
 function register(label,data,panel,opts={}){
  const g=data.finish(),mat=new T.MeshStandardMaterial({map:panel.map,side:T.DoubleSide,roughness:.91,metalness:0,alphaTest:.34,...opts});
  const m=new T.SkinnedMesh(g,mat);m.frustumCulled=false;m.name=label;
  pivot.add(m);meshes.push(m);materials.push(mat);return m;
 }
 const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
 function blend(y,j){
  const {ids,ys}=j;
  if(y<ys[1]+14)return [ids[0],ids[1],smooth((y-ys[1]+14)/28)];
  return [ids[1],ids[2],smooth((y-ys[2]+9)/18)];
 }
 const headMeshes=[];
 function solid(name,start,end,section,skin,cols=14,delta=4){
  const rows=Math.ceil((end-start)/delta)+1;
  for(const face of [true,false]){
   const d=meshData(),map=face?front:rear;
   for(let i=0;i<rows;i++){
    const y=start+(end-start)*i/(rows-1);
    let [l,r,z,rad]=section(y);
    const span=front.span(y,l+x,r+x);
    if(span&&span[1]-span[0]>2){l=span[0]-x;r=span[1]-x}
    const mid=(l+r)/2,width=Math.max(.6,(r-l)*.5);
    const close=(i===0||i===rows-1)?.08:1;
    for(let k=0;k<=cols;k++){
     const angle=Math.PI*(k/cols-.5),a=Math.sin(angle);
     const px=mid+a*width*close, pz=z+(face?1:-1)*Math.cos(angle)*rad*close;
     const tx=face?x+px:back-px;
     d.point(vec(px,y,pz),map.uv(tx,y),skin(y,px));
    }
   }
   d.faces(rows,cols,face);
   const m=register(name+(face?' • frente':' • costas'),d,map);
   if(name==='Cabeça')headMeshes.push(m);
  }
 }
 // The head's median sagittal depth comes from profile scan lines.
 const headAt=eye||55;
 const hairLimit={bee:40,madona:49,rubra:42,wanda:69,nebula:69};
 const bounds={bee:[-27,63],madona:[-55,63],rubra:[-66,67],axio:[-98,95],wanda:[-1,136]};
 const sideRange=y=>side.span(y,...(bounds[id]||[]));

 const sideSpan=sideRange(headAt),sideCenter=sideSpan?(sideSpan[0]+sideSpan[1])/2:0;
 const section=y=>{
  const limit=hairLimit[id]||200;
  let [l,r]=front.span(y,x-limit,x+limit)||[x-1,x+1];
  l-=x;r-=x;
  const span=sideRange(y);
  const measured=span?(span[1]-span[0])*.5:depth;
  const radius=clamp(measured,depth*.68,depth*1.32);
  let rx=clamp((r-l)*.5,1,depth*1.15);
  const age=clamp((y-9)/(neck-9));
  const top=cfg.id==='axio'?60:cfg.id==='bee'?31:cfg.id==='humana'?36:cfg.id==='refrato'?37:cfg.id==='madona'?41:25;
  const dome=.2+.8*smooth((y-6)/top);
  const dz=Math.min(rx*1.25,radius)*(.91+.10*Math.sin(age*Math.PI))*dome;
  if(y>neck-5){l*=1-.48*smooth((y-neck+5)/15);r*=1-.48*smooth((y-neck+5)/15)}
  return [l,r,Math.max(0,age-.35)*5,dz];
 };
 solid('Cabeça',7,neck+10,section,()=>[head],28,2);
 // Side texture in strict profile, with a continuous blend on approach.
 for(const obj of headMeshes){
  const geo=obj.geometry,pos=geo.attributes.position,uv1=[];
  for(let j=0;j<pos.count;j++){
   const y=493-pos.getY(j),row=sideRange(y);
   const r=section(y);
   const u=clamp((pos.getZ(j)-r[2])/Math.max(.5,r[3])*.5+.5);
   uv1.push(...side.uv(row?row[0]+(row[1]-row[0])*u:sideCenter,y));
  }
  geo.setAttribute('profileUV',new T.Float32BufferAttribute(uv1,2));
  obj.material.onBeforeCompile=sh=>{
   sh.uniforms.profileMap={value:side.map};sh.uniforms.sideMix=profileWeight;
   sh.vertexShader='attribute vec2 profileUV;varying vec2 vProfile;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvProfile=profileUV;');
   sh.fragmentShader='uniform sampler2D profileMap;uniform float sideMix;varying vec2 vProfile;\n'+sh.fragmentShader.replace('#include <map_fragment>','diffuseColor *= mix(texture2D(map,vMapUv),texture2D(profileMap,vProfile),sideMix);');
  };
 }
 const profileWeight={value:0};
 const torso=cfg.body;
 solid('Tronco',torso[0]-7,torso.at(-2),y=>{
  const w=line(torso,y);return [-w,w,-2,Math.max(10,Math.min(35,w*.72))];
 },y=>[spine,hip,smooth((y-hipY+65)/58)],20,3);
 for(const s of [-1,1])for(const [key,arr] of [['arm',cfg.arms],['leg',cfg.legs]]){
  if(!arr)continue;
  const step=steps[key+s];
  solid(key+s,arr[0],arr.at(-3),y=>{
   const a=line(arr,y,3,1),b=line(arr,y,3,2),w=(b-a)/2;
   const toe=key==='leg'?smooth((y-452)/29):0;
   const z=key==='arm'?3+smooth((y-arr[0])/125)*5:toe*14;
   return [s>0?a:-b,s>0?b:-a,z,clamp(w*1.04,3,key==='arm'?17:24)+toe*11];
  },y=>blend(y,step),12,3.7);
 }
 if(cfg.skirt){
  const a=cfg.skirt;
  solid('Saia',a[0],a.at(-2),y=>{
   const w=line(a,y);return [-w,w,3,w*.62+8];
  },(y,px)=>[hip,steps['leg'+(px<0?-1:1)].ids[0],.43*smooth((y-a[0])/(a.at(-2)-a[0]))],20,4);
 }
 if(cfg.hair||id==='rubra'||id==='verbena'||id==='nebula'){
  const hair=meshData(),bottom=cfg.hair||({rubra:112,verbena:147,nebula:162})[id];
  for(let i=0;i<=19;i++)for(let j=0;j<=22;j++){
   const v=i/19,u=j/11-1;
   const y=neck-34+v*(bottom-neck+34)-u*u*12;
   const x=u*(id==='rubra'?34:id==='nebula'?45:52)*(1-.42*v**3);
   const z=-18-20*v+u*u*12;
   hair.point(vec(x,y,z),rear.uv(back-x,y),[head,spine,v*.68]);
  }
  hair.faces(20,22);register('Cabelo',hair,rear);
 }
 const append=appendages({cfg,front,rear,side,hip,spine,hipY,bone,register,meshData});
 root.updateMatrixWorld(true);
 const skeleton=new T.Skeleton(bones);
 meshes.forEach(m=>m.bind(skeleton));
 // Front facial landmarks are anchored in texture space to the head bone.

 let previous='';
 function expression(blink,speech){
  if(!mouth)return;
  const sig=[Math.round(blink*10),Math.round(speech*9)].join('-');if(sig===previous)return;previous=sig;
  const r=front.img.height/500,c=front.ctx;
  c.save();c.setTransform(r,0,0,r,front.cv.width*.5+x*r,0);
  c.clearRect(-front.w/2-x,0,front.w,500);
  c.drawImage(front.img,-front.w/2-x,0,front.w,500);
  if(eye&&blink>.03)for(const s of [-1,1]){
   const px=s*eyeX,h=eyeW*(cfg.id==='axio'?.95:.76)*blink;
   c.save();c.translate(px,eye);c.beginPath();c.ellipse(0,0,eyeW+1,h,0,0,Math.PI*2);
   const skin=c.getImageData(Math.round(front.cv.width/2+(x+px)*r),Math.round((eye+eyeW+1)*r),1,1).data;
   c.fillStyle='rgb('+skin[0]+','+skin[1]+','+skin[2]+')';c.fill();
   c.strokeStyle='#24151b';c.lineWidth=1.1;c.beginPath();c.moveTo(-eyeW,0);c.quadraticCurveTo(0,2,eyeW,0);c.stroke();c.restore();
  }
  if(speech>.02){
   const w=cfg.id==='axio'?13:6;
   c.fillStyle='#311320';c.beginPath();c.ellipse(0,mouth,w,speech*w*.55,0,0,Math.PI*2);c.fill();
   if(speech>.47){c.fillStyle='#ca6e75';c.beginPath();c.ellipse(0,mouth+w*speech*.25,w*.63,w*speech*.18,0,0,Math.PI*2);c.fill()}
  }
  c.restore();front.map.needsUpdate=true;
 }
 return {root,pivot,meshes,nodes,bones,base,hipY,joints,cfg,append,expression,profileWeight,materials,
  dispose(){skeleton.dispose();meshes.forEach(m=>{m.geometry.dispose();m.material.dispose()});[front,side,rear].forEach(m=>m.map.dispose())}};
}
