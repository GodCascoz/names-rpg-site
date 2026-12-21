import {loadModel,Avatar,models,directions} from '../v3/avatar.js?v=3.6';
import {paint} from '../v3/paint.js?v=3.3';
export {models,directions};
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
// A cutout must be full length and have clear, separated legs.
// Keep the head rigid. Solve the two articulated chains around the support foot.
function body(ctx,img,a,size,d,phase,moving){
 const w=img.width,h=img.height,k=size/h,split=w*a.pivot;
 const head=Math.min(a.head,1-a.legs-.02)*h,y=h*(1-a.legs),leg=h-y;
 const bob=moving?leg*(.03+.025*Math.cos(phase*2)):0;
 const axis=-Math.sin(d*Math.PI/4);
 ctx.save();ctx.scale(k,k);ctx.translate(-split,-h);
 for(let i=0;i<2;i++){
  const min=i?split:0,b=i?w-split:split,c=min+b/2;
  const t=phase+i*Math.PI,lift=moving?Math.max(0,Math.sin(t)):0;
  const x=split+(c-split)*a.width;
  const hip=[x,y+bob],foot=[x+(moving?leg*.19*axis*Math.cos(t):0),h-leg*.11*lift];
  const knee=joint(hip,foot,leg/2,Math.abs(axis)>.4?Math.sign(axis):i?1:-1);
  knee[0]=knee[0]*Math.abs(axis)+((x+foot[0])*.5)* (1-Math.abs(axis));
  ctx.save();ctx.translate(x,0);ctx.scale(a.width,1);ctx.translate(-x,0);
  limb(ctx,img,min,y,b,leg/2,hip,knee);limb(ctx,img,min,y+leg/2,b,leg/2,knee,foot);ctx.restore();
 }
 const count=a.width===1&&a.build===1?1:18;
 for(let j=0;j<count;j++){
  const f=(j+.5)/count,band=(y-head)/count;
  const width=1+(a.width-1)*Math.min(1,3*f)+(a.build-1)*Math.sin(Math.PI*f);
  ctx.drawImage(img,0,head+j*band,w,band,split*(1-width),head+bob+j*band,w*width,band+.6);
 }
 ctx.drawImage(img,0,0,w,head,0,bob,w,head+.5);
 ctx.restore();
}
export function figures(){
 const cache=new Map(),actors=new Map();
 async function load(key){
  if(!cache.has(key))cache.set(key,loadModel(key).catch(e=>{cache.delete(key);throw e}));
  return cache.get(key);
 }
 async function attach(key){
  const src=await load(key);
  if(!actors.has(key)){
   const a=new Avatar(src.atlas,src.model,!!src.strideFrames);a.images=src.images;actors.set(key,a);
  }
 }
 function draw(ctx,profile,images,x,y,size,d,motion,t,phase){
  const key=profile.model,a=actors.get(key);
  const moving=motion==='walk'||motion==='run'||motion==='fly';
  const cycle=phase??(t*(motion==='run'?2.7:1.55)%1);
  const sheet=profile.views?.[d]||profile.views?.find(Boolean);
  const gear=front=>{
   for(const g of profile.gear||[]){
    const img=images.get(g.file);if(!img||g.front!==front)continue;
    const h=size*g.size,w=h*img.width/img.height;
    ctx.save();ctx.translate(g.x*size,-g.y*size);
    if(!front&&moving)ctx.rotate(.08*Math.sin(cycle*Math.PI*2));
    ctx.drawImage(img,-w/2,-h/2,w,h);ctx.restore();
   }
  };
  ctx.save();ctx.translate(x,y);gear(false);
  if(sheet&&images.has(sheet))body(ctx,images.get(sheet),profile,size,d,cycle*Math.PI*2,moving);
  else if(a){
   a.action=null;a.running=motion==='run';
   a.pose=motion==='fly'?'hover':['sit_idle','lie_idle','hover'].includes(motion)?motion:'idle';
   a.time=t;
   const duration={wave:8/9,cast:1.4,surprise:1,hero:2}[motion];
   if(duration){a.action=motion;a.actTime=t%duration}
   a.animate(moving,0);a.phase=cycle;
   ctx.save();ctx.scale(profile.width||1,1);paint(ctx,a,d,0,0,size,t*1000);ctx.restore();
  }
  gear(true);ctx.restore();
 }
 return {attach,draw};
}
