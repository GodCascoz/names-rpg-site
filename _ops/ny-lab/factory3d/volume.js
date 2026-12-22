import * as T from 'three';
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js';
import {projectInfo} from './contract.js';
export function canvas(w,h){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv;
}
export async function decode(file){
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8*1024*1024)throw Error('Use PNG, JPG ou WebP até 8 MB.');
 const image=await createImageBitmap(file);
 try{
  const {width:w,height:h}=image;
  if(w*h>16000000||Math.min(w,h)<48)throw Error('Use entre 48 px por lado e 16 megapixels.');
  const k=Math.min(1,1536/Math.max(w,h)),cv=canvas(Math.round(k*w),Math.round(k*h));
  cv.getContext('2d').drawImage(image,0,0,cv.width,cv.height);
  return cv;
 }finally{image.close()}
}
// For opaque inputs accept a plain backdrop only. Flood from the boundary so
// pale clothes inside an outline survive. Never send the reference off-device.
export function cut(source,tolerance){
 const {width:w,height:h}=source,ctx=source.getContext('2d'),image=ctx.getImageData(0,0,w,h),p=image.data;
 const corners=[0,w-1,w*(h-1),w*h-1].map(i=>i*4);
 if(corners.every(i=>p[i+3]>200)){
  const bg=[0,1,2].map(c=>corners.reduce((s,i)=>s+p[i+c],0)/4);
  const near=i=>Math.hypot(bg[0]-p[i],bg[1]-p[i+1],bg[2]-p[i+2])<=tolerance;
  if(!corners.every(near))throw Error('Fundo irregular. Use uma imagem recortada ou com fundo liso.');
  const queue=new Int32Array(w*h);let at=0,count=0;
  function add(i){if(p[i*4+3]&&near(i*4)){p[i*4+3]=0;queue[count++]=i}}
  for(let x=0;x<w;x++){add(x);add((h-1)*w+x)}
  for(let y=0;y<h;y++){add(y*w);add((y+1)*w-1)}
  while(at<count){
   const i=queue[at++];if(i%w)add(i-1);if(i%w<w-1)add(i+1);add(i-w);add(i+w);
  }
 }
 let l=w,r=0,t=h,b=0;
 for(let i=0;i<w*h;i++)if(p[i*4+3]>130){
  const x=i%w,y=Math.floor(i/w);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
 }
 if(r-l<12||b-t<24||r-l>2*(b-t))throw Error('Não encontrei um corpo isolado. Importe uma vista de corpo inteiro.');
 const cv=canvas(r-l+1,b-t+1);
 cv.getContext('2d').putImageData(image,-l,-t);
 return cv;
}
export function volume(input,depth,tolerance){
 const views=input.map(v=>v&&cut(v,tolerance));
 const [front,back,side]=views;
 const n=72,mid=n/2,span=Math.min(62,62*front.height/front.width,side?62*side.height/side.width:62);
 const mask=source=>{
  const cv=canvas(n,n),ctx=cv.getContext('2d'),w=span*source.width/source.height;
  ctx.drawImage(source,mid-w/2,mid-span/2,w,span);
  return ctx.getImageData(0,0,n,n).data;
 };
 const f=mask(front),s=side&&mask(side);
 const mc=new MarchingCubes(n,new T.MeshBasicMaterial(),false,false,75000);
 mc.isolation=0;mc.field.fill(-1);
 for(let y=2;y<n-2;y++){
  const row=n*(n-1-y),inside=(x,m)=>m[row*4+x*4+3]>108;
  let min=n,max=0;
  if(s)for(let x=0;x<n;x++)if(inside(x,s)){min=Math.min(x,min);max=Math.max(x,max)}
  for(let x=2;x<n-2;x++){
   if(!inside(x,f))continue;
   let a=x,b=x;while(a>1&&inside(a-1,f))a--;while(b<n-2&&inside(b+1,f))b++;
   const width=b-a+1,dx=(x-(a+b)/2)*2/width;
   const sideDepth=s&&max>min?(max-min+1)/2:Math.max(1.6,Math.min(span*.165,width*.43));
   const r=depth*sideDepth*Math.sqrt(Math.max(0,1-dx*dx));
   const center=s&&max>min?mid+((max+min)/2-mid)*depth:mid;
   for(let z=2;z<n-2;z++){
    const d=r-Math.abs(z-center);
    mc.field[x+y*n+z*n*n]=T.MathUtils.clamp(d,-1,1);
   }
  }
 }
 mc.blur(.55);mc.update();
 if(!mc.count||mc.count>=75000*3)throw Error('Silhueta muito complexa. Use uma referência mais limpa.');
 const pos=mc.geometry.attributes.position.array.slice(0,mc.count*3);
 const atlas=canvas(2048,1024),ctx=atlas.getContext('2d');
 ctx.drawImage(front,0,0,1024,1024);ctx.drawImage(back||front,1024,0,1024,1024);
 const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;
 const hw=span*front.width/front.height,uv=[];
 for(let i=0;i<pos.length;i+=9){
  const rear=mc.geometry.attributes.normal.array[i+2]<0;
  for(let j=i;j<i+9;j+=3){
   const x=pos[j]*mid,y=pos[j+1]*mid;
   const u=T.MathUtils.clamp(.5+x/hw,.004,.996);
   uv.push((rear?1+(back?1-u:u):u)*.5,T.MathUtils.clamp(.5+y/span,.002,.998));
   pos[j]=x/span;pos[j+1]=.5+y/span;pos[j+2]*=mid/span;
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('normal',new T.BufferAttribute(mc.geometry.attributes.normal.array.slice(0,mc.count*3),3));
 mc.geometry.dispose();mc.material.dispose();
 g.computeBoundingBox();const bb=g.boundingBox;
 g.translate(-(bb.min.x+bb.max.x)/2,-bb.min.y,-(bb.min.z+bb.max.z)/2);
 const k=1.2/g.boundingBox.max.y;g.scale(k,k,k);
 const root=new T.Group(),mesh=new T.Mesh(g,new T.MeshStandardMaterial({map,roughness:.8,side:T.DoubleSide}));
 mesh.name='Superficie';root.add(mesh);root.userData=projectInfo('Estudo',1.2,side?'volume-2v':'volume-1v');
 root.userData.backEstimated=!back;
 return {root,groups:{Volume:[mesh]},bones:[],clip:null};
}
