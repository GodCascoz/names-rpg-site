import * as T from 'three';
import {cut,canvas} from '../volume.js';

// Compare three orthographic projections in a common height-normalised frame.
// No image inference or pose-dependent fitting during the measurement.
function normalize(im,tol){
 const ref=cut(im,tol),c=canvas(240,240),ctx=c.getContext('2d');
 const w=216*ref.width/ref.height;
 ctx.drawImage(ref,120-w/2,12,w,216);
 return ctx.getImageData(0,0,240,240).data;
}
export function deviation(renderer,scene,refs,scale,tol){
 const n=384,rt=new T.WebGLRenderTarget(n,n),buf=new Uint8Array(n*n*4);
 const h=scale/100,a=h*.78,cam=new T.OrthographicCamera(-a,a,a,-a,.01,20);
 const old=renderer.getRenderTarget(),panels=[];
 try{
  renderer.setRenderTarget(rt);
  const viewList=refs.length===4?[0,1,3,2]:[0,1,2];
  for(const [j,id] of viewList.entries()){
   if(!refs[id])continue;
   cam.position.set([0,0,-8,8][j],h/2,[8,-8,0,0][j]);cam.lookAt(0,h/2,0);
   renderer.render(scene,cam);renderer.readRenderTargetPixels(rt,0,0,n,n,buf);
   const mask=canvas(n,n),ctx=mask.getContext('2d'),im=ctx.createImageData(n,n);
   for(let y=0;y<n;y++)for(let x=0;x<n;x++)im.data[4*(y*n+x)+3]=buf[4*((n-1-y)*n+x)+3];
   ctx.putImageData(im,0,0);
   const ref=normalize(refs[id],tol),got=normalize(mask,0);
   const c=canvas(240,240),dc=c.getContext('2d'),out=dc.createImageData(240,240);
   let hit=0,union=0;
   for(let i=0;i<got.length;i+=4){
    const u=ref[i+3]>127,v=got[i+3]>127;
    if(!u&&!v)continue;
    union++;if(u&&v)hit++;
    out.data.set(u&&v?[109,124,146,255]:u?[72,216,232,255]:[255,152,92,255],i);
   }
   dc.putImageData(out,0,0);
   const score=Math.round(hit*100/Math.max(1,union));
   const cell=document.createElement('figure'),text=document.createElement('figcaption');
   text.textContent=['Frente','Costas','Perfil D','Perfil E'][j]+' · '+score+'%';
   cell.append(c,text);panels.push({cell,score});
  }
 }finally{renderer.setRenderTarget(old);rt.dispose()}
 return panels;
}
export function stroke(mesh,op){
 const g=mesh.geometry,p=g.attributes.position;
 const center=new T.Vector3(...op.at),v=new T.Vector3(),dir=new T.Vector3(...op.by);
 let count=0;
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);
  const r=v.distanceToSquared(center)/op.r**2;
  if(r>=1)continue;
  v.addScaledVector(dir,(1-r)**2);
  p.setXYZ(i,v.x,v.y,v.z);count++;
 }
 if(count){
  p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();
  if(mesh.isSkinnedMesh){mesh.boundingBox=null;mesh.boundingSphere=null}
 }
 return count;
}
export function validate(target){
 const faults=new Set(target.issues||[]);
 for(const m of Object.values(target.groups).flat()){
  const g=m.geometry,a=g.attributes,w=a.skinWeight,j=a.skinIndex;
  if(!a.position.count||!a.position.array.every(Number.isFinite)||(m.material.map&&!a.uv?.array.every(Number.isFinite)))faults.add(m.name+' • geometria ou UV inválida');
  if(g.index&&!g.index.array.every(i=>i<a.position.count))faults.add(m.name+' • índice inválido');
  if(!m.isSkinnedMesh)continue;
  if(!w||!j||w.count!==a.position.count||j.count!==w.count||!j.array.every(i=>i<target.bones.length)||!w.array.every(x=>x>=0&&x<=1)){
   faults.add(m.name+' • vínculos inválidos');continue;
  }
  for(let i=0;i<w.count;i++)if(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)>.0002){
   faults.add(m.name+' • pesos inválidos');break;
  }
 }
 if(faults.size)throw Error([...faults].join(' · '));
}
