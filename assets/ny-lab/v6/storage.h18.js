import {canonical} from '../v3/catalog.h18.js?rev=afaed6b';
import {validate} from './world.h18.js?rev=afaed6b';
import {areas} from '../v4/rooms.h18.js?rev=84d0e7d';
const limit=24*1024*1024;
// Convert only the deserialized copy. Keep user names and saved originals.
function upgrade(p){
 if(p?.hero?.model!==canonical(p?.hero?.model)){
  p.hero.model=canonical(p.hero.model);
  if(p.hero.name==='Axoloteu'&&Array.isArray(p.hero.views)&&!p.hero.views.some(Boolean))p.hero.name='Dr. Axio';
 }
 if(Array.isArray(p?.maps))for(const m of p.maps)if(Array.isArray(m?.parts))
  for(const o of m.parts)if(o?.model!==canonical(o?.model))o.model=canonical(o.model);
 return p;
}
export function library(uid){
 const opening=new Promise((resolve,reject)=>{
  const req=indexedDB.open('ny6-'+uid,1);
  req.onupgradeneeded=()=>req.result.createObjectStore('builds',{autoIncrement:true});
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>resolve(req.result);
 });
 async function run(method,write,arg){
  const db=await opening;
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('builds',write?'readwrite':'readonly');
   const req=tx.objectStore('builds')[method](arg);
   tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error);
  });
 }
 return {list:()=>run('getAllKeys',false),get:id=>run('get',false,id).then(upgrade),
  add:p=>run('add',true,p),draft:p=>opening.then(db=>new Promise((resolve,reject)=>{
   const tx=db.transaction('builds','readwrite');tx.objectStore('builds').put(p,0);
   tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
  })),close:()=>opening.then(db=>db.close()).catch(()=>{})};
}
export function download(blob,name){
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);
 link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),20000);
}
export async function data(file){
 if(!file||file.size>6*1024*1024)throw Error('Use um arquivo de até 6 MB.');
 const reader=new FileReader();
 return new Promise((ok,fail)=>{
  reader.onload=()=>ok(reader.result);reader.onerror=()=>fail(reader.error);reader.readAsDataURL(file);
 });
}
export async function decode(s){
 if(!/^data:image\/(png|jpeg|webp);base64,/.test(s))throw Error('Use PNG, JPEG ou WebP.');
 const binary=atob(s.split(',')[1]);
 const img=await createImageBitmap(new Blob([Uint8Array.from(binary,c=>c.charCodeAt(0))]));
 if(img.width>4096||img.height>4096||img.width*img.height>9000000){img.close();throw Error('Imagem acima de 4096 px ou 9 megapixels.')}
 return img;
}
export async function prepare(p,images,strict=false){
 const files=validate(p,strict);
 let pixels=0;
 for(const src of files){
  if(src.startsWith('data:audio/'))continue;
  const img=images.get(src)||await decode(src);
  images.set(src,img);
  pixels+=img.width*img.height;
  if(pixels>32000000)throw Error('O conjunto ultrapassa 32 megapixels.');
 }
 for(const m of p.maps)if(m.image){
  const img=images.get(m.image);
  if(img.width!==m.w||img.height!==m.h)throw Error('Resolução do cenário incompatível.');
 }
}
export function bundle(p){
 validate(p,false);
 const blob=new Blob([JSON.stringify(p)],{type:'application/json'});
 if(blob.size>limit)throw Error('O projeto ultrapassa 24 MB.');
 return blob;
}
export async function unpack(file){
 if(file.size>limit)throw Error('Projeto maior que 24 MB.');
 const p=JSON.parse(await file.text(),(k,v)=>{
  if(['__proto__','constructor','prototype'].includes(k))throw Error('Chave inválida no projeto.');
  return v;
 });
 validate(upgrade(p),false);return p;
}
export async function background(m){
 const img=new Image();
 img.src=new URL(areas[m.base].file,new URL('../v4/rooms.h18.js?rev=84d0e7d',import.meta.url));
 await img.decode();return img;
}
