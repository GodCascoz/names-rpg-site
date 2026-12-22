import {pose} from '../v3/gait.h18.js?rev=afaed6b';
// The sheets use four columns, then front, back and right-facing rows.
// Each view has its own crown, sole and centre. The profile faces left by reflection.
export const people=[
 // name, age, stature (m), pace (m/s), walking radius, vigilance, umbrella
 ['Janaína',32,1.70,1.39,6.5,1.0,'#ca553c'],
 ['Otávio',74,1.64,.89,4.2,1.1,'#456657'],
 ['Mei',10,1.34,1.26,3.7,1.25,'#c54042'],
 ['Davi',23,1.82,1.57,7.6,.83,'#3b6595'],
 ['Celina',69,1.56,.97,4.8,1.08,'#8150a0'],
 ['Caio',9,1.28,1.31,3.5,1.3,'#289889'],
 ['Rui',48,1.88,1.20,5.5,.92,'#ac582f'],
 ['Lia',19,1.66,1.47,7,1.17,'#487c60'],
 ['Bento',56,1.79,1.19,5,.93,'#72374b'],
 ['Samira',28,1.61,1.38,6,1.07,'#bf77ae'],
 ['Ian',13,1.50,1.42,5,1.14,'#263e86'],
 ['Inti',39,1.64,1.32,6,.98,'#bd492d'],
 ['Sun-hee',78,1.52,.83,4,1.17,'#a54d44'],
 ['Arjun',35,1.83,1.45,7,.9,'#167878'],
 ['Bia',7,1.20,1.15,3.5,1.32,'#f26a92'],
 ['Álvaro',48,1.86,1.21,5.8,.98,'#577da3'],
 ['Mateo',19,1.74,1.54,7.8,1.08,'#cf5c38'],
 ['Helena',42,1.69,1.40,6,1.05,'#39466b'],
 ['Kenji',68,1.67,1.05,5,1.1,'#4c7042'],
 ['Yara',17,1.62,1.52,7.2,1.19,'#058c94']
].map(([name,age,meters,pace,radius,vigilance,color],id)=>({name,age,meters,pace,radius,vigilance,color,id}));
const views=[
 [[19,504,137],[15,506,134],[25,498,125,128,341]],
 [[46,504,129],[45,508,130],[48,497,120,118,349]],
 [[81,505,123],[79,508,121],[80,497,111,109,355]],
 [[16,506,113],[17,510,114],[30,500,104,105,345]],
 [[21,500,128],[17,503,126],[31,492,116,116,351]],
 [[60,497,128],[53,499,127],[55,490,108,107,349]],
 [[20,501,124],[11,502,122],[16,492,101,102,336]],
 [[12,500,137],[11,500,138],[19,495,124,124,337]],
 [[20,504,131],[15,506,134],[19,497,131,131,349,-1,266]],
 [[23,505,130],[17,506,130],[21,497,130,130,349]],
 [[34,504,124],[29,506,123],[33,497,117,117,342,1,241]],
 [[19,504,124],[14,505,122],[21,497,116,116,348,-9,254]],
 [[32,500,135],[31,498,136],[34,497,118,118,356]],
 [[10,500,127],[7,499,126],[4,497,123,123,336]],
 [[37,500,123],[36,500,122],[34,496,111,111,347,2,239]],
 [[17,500,121],[12,499,120],[11,497,110,110,348,-8,251]],
 [[18,499,130],[17,502,131],[16,496,121,121,332]],
 [[24,498,127],[22,502,126],[28,496,119,119,339]],
 [[21,497,124],[19,503,125],[26,496,116,116,345]],
 [[28,499,126],[27,503,124],[28,496,117,117,340,0,254]]
];
const sheets=[];
export async function loadPeople(){
 await Promise.all([0,1,2,3,4].map(async i=>{
  const img=new Image();
  img.src=new URL('moradores-'+(i+1)+'.webp',import.meta.url);
  await img.decode();sheets[i]=img;
 }));
}
function umbrella(c,size,color,wind){
 c.save();c.scale(size,size);c.translate(.22,-.51);c.rotate(wind);
 c.lineCap='round';c.lineWidth=.021;c.strokeStyle='#25202c';
 c.beginPath();c.moveTo(0,.07);c.lineTo(0,-.59);c.lineTo(-.18,-.59);c.lineTo(-.18,-.83);c.stroke();
 c.translate(-.18,-.59);
 c.beginPath();c.moveTo(-.52,0);c.bezierCurveTo(-.44,-.31,.44,-.31,.52,0);
 for(let i=2;i>=-1;i--)c.quadraticCurveTo((i-.5)*.26,-.066,(i-1)*.26,0);
 c.fillStyle=color;c.fill();c.stroke();
 c.lineWidth=.012;
 for(const x of [-.26,0,.26]){
  c.beginPath();c.moveTo(0,-.23);c.quadraticCurveTo(x*.84,-.2,x,0);c.stroke();
 }
 c.restore();
}
// Fill a single stride lazily per walker. A turn reuses the same eight slots.
// Gallery portraits and close zoom retain the original sheet resolution.
const strides=new WeakMap();
export function paintPerson(c,n,x,y,size,t,still=false){
 const {id,color}=n.profile;
 if(!sheets[id>>2])return;
 const moving=n.moving&&!still;
 const frame=moving?Math.floor(n.phase*4/Math.PI)%8:-1;
 if(moving&&size<110&&c.getTransform().a*size<=150){
  const key=n.direction*2+Number(!!n.fleeing);
  let item=strides.get(n);
  if(!item){
   const canvas=document.createElement('canvas');canvas.width=128*4;canvas.height=176*2;
   item={canvas,ctx:canvas.getContext('2d')};strides.set(n,item);
  }
  if(item.key!==key){item.key=key;item.ready=0}
  const sx=128*(frame%4),sy=176*(frame>>2);
  if(!(item.ready&(1<<frame))){
   item.ctx.clearRect(sx,sy,128,176);
   body(item.ctx,n,sx+64,sy+158,144,frame);
   item.ready|=1<<frame;
  }
  const f=size/144;
  c.drawImage(item.canvas,sx,sy,128,176,x-64*f,y-158*f,128*f,176*f);
 }else body(c,n,x,y,size,frame);
 if(n.rain){c.save();c.translate(x,y);umbrella(c,size,color,still?0:Math.sin(t*.003+id)*.04);c.restore()}
 if(n.alert>0)alertMark(c,n,x,y,size);
}
function body(c,n,x,y,size,frame){
 const {id}=n.profile,img=sheets[id>>2];
 if(!img)return;
 const side=n.direction===2||n.direction===6;
 const row=side?2:n.direction>=3&&n.direction<=5?1:0;
 const [top,sole,center,split=center,joint=sole-153,l=1,r=255]=views[id][row];
 const left=id%4*256,base=row*512,h=sole-top,k=size/h;
 c.save();c.translate(x,y);
 if(n.direction===2)c.scale(-1,1);
 if(n.fleeing&&side)c.transform(1,0,-.075,1,0,0);
 c.scale(k,k);c.translate(-center,-sole);
 function strip(x,a,end,b){
  c.drawImage(img,left+x,base+a,end-x,b-a,x,a,end-x,b-a);
 }
 if(frame<0){
  strip(l,top-2,r,sole+2);
 }else{
  // Same two-link joint solver as the avatar gait. Project a complete
  // support interval onto each painted leg, with the other foot passing.
  const phase=frame/4,step=phase%1;
  const {stance,passing,hip}=pose(step,.18);
  const rise=(hip-.465)*h;
  const diagonal=!side&&n.direction%2;
  const dx=side?.83:diagonal?(n.direction<4?-.38:.38):0;
  const dy=side?0:(row?-.19:.19)*(diagonal?.72:1);
  const support=Math.floor(phase)%2?-1:1;
  // Leave hands on the upper body and preserve sole thickness. A horizontal
  // cross-section stays intact at each joint even while the legs cross.
  const start=Math.max(joint,top+h*(side?.709:.703));
  const ankle=sole-.083*h,knee=start+(ankle-start)*.48;
  for(const sign of [1,-1]){
   // In profile the two painted trouser legs are interchangeable. Swap
   // their roles as the feet pass, so the rear trouser never folds inside out.
   const front=side?(stance.x>passing.x?1:-1):support;
   const leg=sign===front?stance:passing;
   const from=sign<0?l:split,to=sign<0?split:r;
   const spread=side?sign*h*.132:0;
   const footX=leg.x*h*dx-spread,footY=h*((.05-leg.y)*.55+dy*leg.x);
   const kneeX=footX*.48+(leg.kx-leg.x*.5)*h*dx*.27;
   const kneeY=(footY-rise)*.48+dy*h*(leg.kx-leg.x*.5)*.21;
   function bone(a,b,u,v,U,V){
    c.save();c.translate(u,a+v);
    c.transform(1,0,(U-u)/(b-a),1+(V-v)/(b-a),0,0);c.translate(0,-a);
    strip(from,a-1,to,b+1);c.restore();
   }
   bone(start,knee,0,-rise,kneeX,kneeY);
   bone(knee,ankle,kneeX,kneeY,footX,footY);
   bone(ankle,sole+1,footX,footY,footX,footY);
  }
  c.translate(center,start-rise);
  c.transform(1,0,(side?.017:.032)*Math.cos(phase*Math.PI),1,0,0);
  c.translate(-center,-start);
  const shoulder=top+h*.356,edge=h*(side?.115:.126);
  strip(l,top-2,r,shoulder+1);
  strip(center-edge,shoulder,center+edge,start+1);
  for(const sign of [-1,1]){
   const pivot=center+sign*edge;
   c.save();c.translate(pivot,shoulder);
   if(side)c.scale(1-.32*Math.sin(step*Math.PI),1);
   else c.transform(1,sign*.15*Math.cos(phase*Math.PI),0,1,0,0);
   c.translate(-pivot,-shoulder);
   strip(sign<0?l:pivot-1,shoulder,sign<0?pivot+1:r,start+1);c.restore();
  }
 }
 c.restore();
}
function alertMark(c,n,x,y,size){
  c.save();c.translate(x,y-size*(n.rain?1.48:1.12));
  c.fillStyle='#ffdf86';c.strokeStyle='#28191a';c.lineWidth=3;
  c.font='bold 18px system-ui';c.textAlign='center';
  c.strokeText('!',0,0);c.fillText('!',0,0);c.restore();
}
