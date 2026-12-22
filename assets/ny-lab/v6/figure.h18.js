import {loadModel,models,directions,cycleLength,pace,duration} from '../v3/avatar.h18.js?rev=afaed6b';
import {paint} from '../v3/paint.h18.js?rev=afaed6b';
import {reference} from '../v3/catalog.h18.js?rev=afaed6b';
import {supportFor} from '../v3/support.h18.js?rev=afaed6b';
import {strideSample} from '../v3/gait.h18.js?rev=afaed6b';
export {models,directions,duration,pace};
export function walkCycle(profile=models[reference],running=false){
 const key=profile.views?.some(Boolean)?reference:profile.model||profile.key;
 return cycleLength(supportFor(key,key===reference),profile.height||profile.meters,running?pace.run:pace.walk,running);
}
export const motions={idle:'Parado',walk:'Andar',run:'Correr',wave:'Acenar',sit_idle:'Sentado',lie_idle:'Deitado',hover:'Pairar',fly:'Voar',cast:'Conjurar',surprise:'Surpresa',hero:'Pose heroica'};
export function joint(hip,foot,length,side){
 const x=foot[0]-hip[0],y=foot[1]-hip[1],d=Math.hypot(x,y)||1;
 const h=side*Math.sqrt(Math.max(0,length*length-d*d/4));
 return [hip[0]+x/2+y*h/d,hip[1]+y/2-x*h/d];
}
function limb(ctx,img,x,y,w,h,from,to){
 // Both sections share an entire joint edge, including the outline of the boot.
 ctx.save();ctx.transform(1,0,(to[0]-from[0])/h,(to[1]-from[1])/h,from[0],from[1]);
 ctx.drawImage(img,x,y,w,h,-w/2,-.35,w,h+.7);ctx.restore();
}
// Each view is a full-body cutout. Keep its face rigid and articulate the
// outer arm strips separately. Use the same two four-frame stances as Axio.
function body(ctx,img,a,d,frame,motion,amount){
 const w=img.width,h=img.height,split=w*a.pivot,y=h*(1-a.legs),leg=h-y;
 const head=Math.min(a.head,1-a.legs-.02)*h,torso=y-head;
 const run=motion==='run',move=run||motion==='walk',sit=motion==='sit_idle'?amount:0;
 const axis=-Math.sin(d*Math.PI/4),depth=Math.cos(d*Math.PI/4);
 const t=frame%4/4,pass=Math.sin(Math.PI*t),swing=Math.cos(frame*Math.PI/4);
 const bob=sit*(leg-.19*h)+(move?leg*(.065-.04*pass*pass):0);
 ctx.save();ctx.translate(-split,-h);
 for(let i=0;i<2;i++){
  const min=i?split:0,b=i?w-split:split,c=min+b/2;
  const sample=strideSample(frame,i,d);
  const stride=move?sample.travel*h:0;
  const lift=move?sample.lift*h*(run?1.45:1):0;
  const x=split+(c-split)*a.width,hip=[x,y+bob];
  const foot=[x+axis*(stride+sit*leg*.37),h-lift+depth*stride*.5];
  const knee=joint(hip,foot,leg/2,Math.abs(axis)>.4?Math.sign(axis):i?1:-1);
  knee[0]=knee[0]*Math.abs(axis)+(x+foot[0])*.5*(1-Math.abs(axis));
  knee[1]+=(hip[1]+depth*leg*.13-knee[1])*sit;
  ctx.save();ctx.translate(x,0);ctx.scale(a.width,1);ctx.translate(-x,0);
  limb(ctx,img,min,y,b,leg/2,hip,knee);limb(ctx,img,min,y+leg/2,b,leg/2,knee,foot);ctx.restore();
 }
 const arm=Math.min(w*.19,h*.105),count=a.width===1&&a.build===1?1:18;
 const angles=[-1,1].map(side=>{
  if(move)return side*swing*(run ? .48 : .27)*(.35+.65*Math.abs(axis));
  if(motion==='wave'&&side===(axis<0?-1:1))return -side*(2.15+.4*Math.sin(frame*Math.PI/2))*amount;
  if(motion==='cast')return -(Math.abs(axis)>.4?Math.sign(axis):side)*1.53*amount;
  if(motion==='hero')return -side*.44*amount;
  if(motion==='surprise')return -side*1.97*amount;
  if(motion==='fly')return -side*.8;
  return 0;
 });
 const left=angles[0]?arm:0,right=angles[1]?arm:0;
 for(let j=0;j<count;j++){
  const f=(j+.5)/count,band=torso/count;
  const width=1+(a.width-1)*Math.min(1,3*f)+(a.build-1)*Math.sin(Math.PI*f);
  ctx.drawImage(img,left,head+j*band,w-left-right,band,split+(left-split)*width,head+bob+j*band,(w-left-right)*width,band+.6);
 }
 for(const [i,angle] of angles.entries())if(angle){
  const x=i?w-arm:0,px=i?x:arm,py=head+torso*.14;
  ctx.save();ctx.translate(px,py+bob);ctx.rotate(angle);
  ctx.drawImage(img,x,head,arm,torso,x-px,head-py,arm,torso);ctx.restore();
 }
 ctx.drawImage(img,0,0,w,head,0,bob,w,head+.5);
 ctx.restore();
}
function gear(ctx,profile,images,front,size,phase){
 for(const g of profile.gear||[]){
  const img=images.get(g.file);if(!img||g.front!==front)continue;
  const h=size*g.size,w=h*img.width/img.height;
  ctx.save();ctx.translate(g.x*size,-g.y*size);
  if(!front&&phase)ctx.rotate(.08*Math.sin(phase*Math.PI*2));
  ctx.drawImage(img,-w/2,-h/2,w,h);ctx.restore();
 }
}
// Profile snapshots are immutable between editor revisions. Cache only the
// body, never time-dependent effects, and bound canvas memory per wearer.
export function costume(profile,images,shared=false){
 const frames=new Map(),fallback=profile.views.find(Boolean);
 const pixelLimit=shared?900000:6000000;
 const views=profile.views.map(src=>{
  const img=images.get(src||fallback);
  if(!img)return null;
  // Fit a full stride in the shared cache, including wider silhouettes.
  const extra=img.width/img.height*Math.max(profile.pivot,1-profile.pivot)*Math.max(1,profile.width)+.48;
  const perPose=Math.max(1,Math.floor(Math.sqrt(pixelLimit/(8*4.1*extra))));
  return {img,extra,perPose};
 });
 let pixels=0;
 return (ctx,a,d,size)=>{
  if(!views[d])return;
  const {img,extra,perPose}=views[d];
  let motion=a.action||a.state,u=a.moving?a.phase:(a.time%1),amount=1;
  if(a.action){
   u=Math.min(.999,a.actTime/duration[a.action]);
   amount=Math.min(1,5*u,5*(1-u));
  }else if(['sit','stand_up','lie','get_up','takeoff','land'].includes(motion)){
   const [fps,seq]=a.atlas.clips[motion];
   u=Math.min(.999,a.time*fps/seq[d].length);
   amount=['stand_up','get_up','land'].includes(motion)?1-u:u;
   motion=({sit:'sit_idle',stand_up:'sit_idle',lie:'lie_idle',get_up:'lie_idle',takeoff:'hover',land:'hover'})[motion];
  }
  const frame=Math.floor(u*8),axis=-Math.sin(d*Math.PI/4);
  amount=Math.round(amount*8)/8;
  ctx.save();
  if(motion==='lie_idle'){
   ctx.translate(0,-size*(.5-.23*amount));ctx.rotate((axis<0?-1:1)*Math.PI/2*amount);ctx.translate(0,size*.5);
  }else if(motion==='fly'||motion==='hover'){
   ctx.translate(0,-size*(.5+.034*Math.sin(u*2*Math.PI)*amount));
   ctx.rotate(axis*(motion==='fly' ? .91 : .09)*amount);ctx.translate(0,size*.5);
  }
  gear(ctx,profile,images,false,size,a.phase);
  const animated=motion==='walk'||motion==='run'||motion==='wave';
  const res=shared?Math.min(perPose,size>140?192:120):(size>300?512:size>140?256:160);
  const key=[d,motion,animated?frame:0,amount,res].join('/');
  let tile=frames.get(key);
  if(!tile){
   const k=Math.min(res,1024/extra)/img.height;
   const cv=document.createElement('canvas');
   const x=Math.ceil(extra*img.height*k),y=Math.ceil(1.5*img.height*k);
   cv.width=2*x;cv.height=Math.ceil(1.95*img.height*k);
   const c=cv.getContext('2d');c.translate(x,y);c.scale(k,k);
   body(c,img,profile,d,frame,motion,amount);
   tile={cv,x,y,h:img.height*k};
   pixels+=cv.width*cv.height;
   while(pixels>pixelLimit&&frames.size){
    const [old,{cv:prev}]=frames.entries().next().value;
    pixels-=prev.width*prev.height;frames.delete(old);
   }
   frames.set(key,tile);
  }
  const k=size/tile.h;
  ctx.drawImage(tile.cv,-tile.x*k,-tile.y*k,tile.cv.width*k,tile.cv.height*k);
  gear(ctx,profile,images,true,size,a.phase);
  ctx.restore();
 };
}
export function figures(){
 const actors=new Map();
 let current,skin;
 async function attach(key){
  if(!actors.has(key))actors.set(key,await loadModel(key));
 }
 function draw(ctx,profile,images,x,y,size,d,motion,t,phase){
  const custom=profile.views?.some(Boolean);
  const a=actors.get(custom?reference:profile.model||profile.key);
  if(!a)return;
  const moving=motion==='walk'||motion==='run'||motion==='fly';
  a.running=motion==='run';
  a.pose=motion==='fly'?'hover':['sit_idle','lie_idle','hover'].includes(motion)?motion:'idle';
  a.time=t;a.action=duration[motion]?motion:null;
  if(a.action)a.actTime=t%duration[motion];
  a.animate(moving,0);
  if(moving)a.phase=phase??(t*a.speed/(motion==='fly'?2*a.atlas.stride*profile.height:walkCycle(profile,a.running))%1);
  if(custom&&current!==profile){current=profile;skin=costume(profile,images)}
  if(!custom&&profile.views){current=null;skin=null}
  ctx.save();ctx.translate(x,y);
  try{
   if(custom)a.skin=skin;
   else{gear(ctx,profile,images,false,size,a.phase);ctx.save();ctx.scale(profile.width||1,1)}
   paint(ctx,a,d,0,0,size,t*1000);
   if(!custom){ctx.restore();gear(ctx,profile,images,true,size,a.phase)}
  }finally{a.skin=null;ctx.restore()}
 }
 return {attach,draw};
}

// Import only appearance. Never bind a sheet, send artwork, or replace a map.
export async function tryOn(file){
 const {unpack,decode}=await import('./storage.h18.js?rev=afaed6b');
 const {hero}=await unpack(file);
 if(!hero.views.every(Boolean))throw Error('Complete as oito vistas na Fábrica.');
 if(!hero.name.trim()||hero.head+hero.legs>=.96)throw Error('Confira o nome e as medidas na Fábrica.');
 const images=new Map();
 let pixels=0;
 const release=()=>{for(const img of images.values())img.close();images.clear()};
 try{
  for(const src of new Set([...hero.views,...hero.gear.map(g=>g.file)])){
   if(!src)continue;
   const img=await decode(src);
   images.set(src,img);
   pixels+=img.width*img.height;
   if(pixels>32000000)throw Error('Limite de 32 megapixels por avatar.');
  }
  const a=await loadModel(reference);
  a.model={...a.model,name:hero.name,meters:hero.height};
  a.skin=costume(hero,images);a.release=release;
  return a;
 }catch(e){release();throw e}
}
