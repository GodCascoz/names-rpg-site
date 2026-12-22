import {ornaments} from './anatomy.js';
import {curve,anatomy} from './contours.js';
import {wrap} from './surface.js';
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
 return {cv,map,w,pixels,span,ctx,img,uv:(x,y)=>[clamp(.5+x/w,.002,.998),clamp(1-y/500,.002,.998)]};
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
  cap(rows,cols){
   const b=(rows-1)*(cols+1);
   for(let j=1;j<cols-1;j++)index.push(0,j,j+1,b,b+j+1,b+j);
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
export function makeModel(images,id,fit){
 const front=panel(images[0]),side=panel(images[1]),rear=panel(images[2]);
 const fitting=fit?.(front,side,rear,models[id]);
 const cfg=fitting?.cfg||models[id];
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
 const shape=fitting?.shape||anatomy(id,cfg),textures=[],checks=[];
 let portrait;const profileWeight={value:0};
 function loft(label,key,start,end,section,skin,cols,spacing,useSide=true){
  const data=meshData(),rows=Math.ceil((end-start)/spacing)+1,stations=[];
  const shapeAt=y=>{
   const [left,right,cz,rz,sz=shape.hip+cz,sr=rz,sy=y]=section(y);
   return {mid:(left+right)/2,r:Math.max(.5,(right-left)/2),cz,rz,sz,sr,sy,y,x,back};
  };
  for(let i=0;i<rows;i++){
   const y=start+(end-start)*i/(rows-1),ring=shapeAt(y);
   const floor=key==='leg'?smooth((y-450)/(end-450))*(493-end):0;
   stations.push(ring);
   const {mid,r,cz,rz}=ring;
   for(let j=0;j<=cols;j++){
    const a=(j/cols-.5)*Math.PI*2,px=mid+Math.sin(a)*r;
    data.point(vec(px,y+floor,cz+Math.cos(a)*rz),[j/cols,1-i/(rows-1)],skin(y,px));
   }
  }
  data.faces(rows,cols,true);data.cap(rows,cols);
  const tex=wrap(key,stations,[front,rear,side],useSide,key==='head'?2.6:1.85,cfg);
  textures.push(tex.map);checks.push(tex.faults);if(key==='head')portrait=tex;
  const obj=register(label,data,tex);
  if(key==='head'){
   const uv=[];
   for(const row of stations)for(let j=0;j<=cols;j++){
    const z=Math.cos((j/cols-.5)*Math.PI*2);
    uv.push(...side.uv(row.sz+row.sr*z*.97,row.sy));
   }
   obj.geometry.setAttribute('profileUV',new T.Float32BufferAttribute(uv,2));
   obj.material.onBeforeCompile=sh=>{
    sh.uniforms.profileMap={value:side.map};sh.uniforms.sideMix=profileWeight;
    sh.vertexShader='attribute vec2 profileUV;varying vec2 vProfile;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvProfile=profileUV;');
    sh.fragmentShader='uniform sampler2D profileMap;uniform float sideMix;varying vec2 vProfile;\n'+sh.fragmentShader.replace('#include <map_fragment>',[
     'vec4 ink = texture2D(map,vMapUv);',
     'vec4 lateral = texture2D(profileMap,vProfile);',
     'diffuseColor *= mix(ink,lateral,sideMix*smoothstep(.38,.91,lateral.a));'
    ].join('\n'));
   };
  }
  const normal=obj.geometry.attributes.normal;
  for(let i=0;i<rows;i++){
   const l=i*(cols+1),r=l+cols;
   const v=new T.Vector3().fromBufferAttribute(normal,l).add(new T.Vector3().fromBufferAttribute(normal,r)).normalize();
   normal.setXYZ(l,v.x,v.y,v.z);normal.setXYZ(r,v.x,v.y,v.z);
  }
 }
 const limit=({bee:39,madona:43,rubra:42,wanda:58,nebula:56})[id]||100;
 const begin=shape.start||7,finish=shape.end||neck+9;
 loft('Cabeça','head',begin,finish,y=>{
  const preset=shape.skull(y);
  if(preset){
   const [r,l,h,mid]=preset;
   return [-r,r,(h+l)/2,(h-l)/2,mid+(h+l)/2,(h-l)/2];
  }
  const span=front.span(y,x-limit,x+limit)||[x-2,x+2];
  const w=(span[1]-span[0])/2,mid=(span[0]+span[1])/2-x;
  const radius=Math.min(depth*1.11,w*1.14)*(.3+.7*smooth((y-begin)/21));
  const z=4*smooth((y-neck+48)/30);
  return [mid-w,mid+w,z,radius,shape.face+z,radius];
 },()=>[head],40,1.65);
 ornaments({cfg,register,meshData,head,front});
 const torso=cfg.body;
 loft('Tronco','body',torso[0]-7,torso.at(-2),y=>{
  const w=curve(torso,y),[l,h]=shape.torso(y,w);
  const bottom=cfg.veil?1:1-.57*smooth((y-torso.at(-2)+16)/16);
  const k=bottom*(.6+.4*smooth((y-torso[0]+7)/7));
  return [-w*k,w*k,(l+h)/2,(h-l)*.5*k];
 },y=>[spine,hip,smooth((y-hipY+65)/58)],32,2,false);
 for(const s of [-1,1])for(const [key,arr] of [['arm',cfg.arms],['leg',cfg.legs]]){
  if(!arr)continue;
  const step=steps[key+s],arm=key==='arm',start=arr[0]-(arm?6:2),end=arr.at(-3);
  loft((arm?'Braço ':'Perna ')+(s>0?'E':'D'),key,start,end,y=>{
   const l=curve(arr,y,3,1),h=curve(arr,y,3,2);
   const span=front.span(y,s<0?x-h:x+l,s<0?x-l:x+h);
   let mid=s*(l+h)/2,r=(h-l)*.5;
   if(span&&span[1]-span[0]>3&&id!=='madona'){
    const w=(span[1]-span[0])*.5;
    mid=mid*.18+((span[0]+span[1])*.5-x)*.82;r=r*.18+w*.82;
   }
   const [z,depth,sz]=shape.limb(key,y,r);
   const k=(.29+.71*Math.sqrt(Math.max(0,1-(1-clamp((y-start)/13))**2)))*(arm?.42+.58*smooth((end-y)/7):.9+.10*smooth((end-y)/4));
   const sy=arm?y+(id==='madona'?5:0)*smooth((y-190)/50):y;
   return [mid-r*k,mid+r*k,z,depth*k,sz,depth*k,sy];
  },y=>blend(y,step),20,2.5,!(id==='wanda'&&arm)&&!(id==='nebula'));
 }
 if(cfg.skirt){
  const a=cfg.skirt;
  loft('Saia','skirt',a[0],a.at(-2),y=>{
   const w=curve(a,y);return [-w,w,2,w*(id==='madona'?.46:.62)+7];
  },(y,px)=>[hip,steps['leg'+(px<0?-1:1)].ids[0],.43*smooth((y-a[0])/(a.at(-2)-a[0]))],32,3,false);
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
  front.pixels=c.getImageData(0,0,front.cv.width,Math.ceil((finish+1)*r)).data;
  portrait.update(Math.max(begin,(eye||mouth)-eyeW-5),mouth+11);
 }
 return {root,pivot,checks,meshes,nodes,bones,base,hipY,joints,cfg,append,expression,profileWeight,materials,
  dispose(){skeleton.dispose();textures.forEach(t=>t.dispose());meshes.forEach(m=>{m.geometry.dispose();m.material.dispose()});[front,side,rear].forEach(m=>m.map.dispose())}};
}
