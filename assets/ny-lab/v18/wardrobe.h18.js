// Art is fetched separately from movement, only when its wearer is visible.
const inRange=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
async function unpack({rig,png}){
 const {body,gear,sizes}=rig;
 const [height,width,legs,head,pivot,build]=body;
 if(!inRange(height,.4,4)||!inRange(width,.6,1.6)||!inRange(legs,.25,.66)||
    !inRange(head,.12,.45)||head+legs>=.96||!inRange(pivot,.2,.8)||!inRange(build,.7,1.4)||
    sizes.length!==13||gear.length!==5||typeof png!=='string'||png.length>1420000)throw Error('rig');
 const raw=atob(png),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)),header=new DataView(bytes.buffer);
 if(bytes.length>1048576||header.getUint32(0)!==0x89504e47||header.getUint32(16)!==768||header.getUint32(20)!==768)
  throw Error('atlas');
 const {costume}=await import('../v6/figure.h18.js?rev=afaed6b');
 const img=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
 const images=new Map();
 try{
  if(img.width!==768||img.height!==768)throw Error('size');
  for(const [i,[w,h]] of sizes.entries()){
   if(i>=8&&!w&&!h)continue;
   if(!Number.isInteger(w)||!Number.isInteger(h)||!inRange(w,1,192)||!inRange(h,1,192))throw Error('crop');
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;
   cv.getContext('2d').drawImage(img,i%4*192,Math.floor(i/4)*192,w,h,0,0,w,h);
   images.set(i+1,cv);
  }
 }finally{img.close()}
 const profile={height,width,legs,head,pivot,build,views:[1,2,3,4,5,6,7,8],gear:gear.map(([x,y,size,front],i)=>{
  if(!inRange(x,-1,1)||!inRange(y,-.5,1.5)||!inRange(size,.05,2)||typeof front!=='boolean')throw Error('gear');
  return {file:9+i,x,y,size,front};
 })};
 return {height,skin:costume(profile,images,true)};
}
export function wardrobe(request){
 const seats=new Map();
 let busy=0;
 function sync(hub){
  if(!hub){seats.clear();return}
  const keep=new Set();
  for(const {seat,outfit} of hub.roster){
   if(!outfit)continue;
   const id=seat===hub.self?0:seat;
   keep.add(id);
   if(seats.get(id)?.version!==outfit)seats.set(id,{seat,version:outfit,retry:0});
  }
  for(const id of seats.keys())if(!keep.has(id))seats.delete(id);
 }
 async function fetchLook(id,slot){
  const {seat,version}=slot;
  busy++;slot.loading=true;
  try{
   const packet=await request('outfit',{seat,version});
   if(seats.get(id)!==slot||packet.version!==version)return;
   const visual=await unpack(packet);
   if(seats.get(id)===slot)slot.visual=visual;
  }catch{
   // Keep the normal actor playable during a network or decoding failure.
   slot.retry=performance.now()+15000;
  }finally{busy--;slot.loading=false}
 }
 function visible(id){
  const slot=seats.get(id);
  if(!slot)return;
  if(!slot.visual&&!slot.loading&&busy<2&&performance.now()>=slot.retry)fetchLook(id,slot);
  return slot.visual;
 }
 return {sync,visible,peek:id=>seats.get(id)?.visual,clearSelf:()=>seats.delete(0)};
}
