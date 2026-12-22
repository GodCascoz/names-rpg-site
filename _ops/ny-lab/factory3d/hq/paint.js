import {add,sub,rot,dist,half} from './rig.js';
const direction=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
export function stamp(c,t){
 if(t)c.drawImage(t.cv,t.x,t.y,t.w,t.h);
}
function bone(c,{a,b,art},p,q){
 c.save();c.translate(...p);c.rotate(direction(p,q)-direction(a,b));c.scale(1,dist(p,q)/Math.max(1,dist(a,b)));c.translate(-a[0],-a[1]);stamp(c,art);c.restore();
}
function bridge(c,p,q,r,color){
 c.save();c.lineCap='round';c.beginPath();c.moveTo(...p);c.lineTo(...q);c.lineWidth=2*r+2;c.strokeStyle='#231a25';c.stroke();
 const g=c.createLinearGradient(p[0]-r,p[1]-r,p[0]+r,p[1]+r);
 g.addColorStop(0,'#271d26');g.addColorStop(.44,color);g.addColorStop(.65,color);g.addColorStop(1,'#30202b');
 c.lineWidth=2*r;c.strokeStyle=g;c.stroke();c.restore();
}
const fabric={wanda:'#721432',promethea:'#bd774d',apostelwein:'#674048',axio:'#dccfc9',verbena:'#975a42',noctis:'#363038'};
function limb(c,r,p,i,leg,far){
 const ps=(leg?p.feet:p.arms)[i],bones=(leg?r.legs:r.arms)[i],tint=fabric[r.model];
 c.save();
 if(far)c.filter='brightness(.66)';
 // Joint liners prevent small gaps when a highly bent segment reveals an occluded edge.
 const width=leg?(r.model==='axio'?18:r.model==='wanda'?10:13):r.model==='axio'?12:8;
 for(let j=0;j<2;j++){
  const a=ps[j],b=ps[j+1];
  bridge(c,a,b,width-(j?2:0),tint);
 }
 if(r.side&&leg&&r.skirt>r.m[10]+25){
  bridge(c,ps[0],ps[1],r.model==='apostelwein'?22:18,r.model==='promethea'?'#932431':r.model==='verbena'?'#836e50':'#a95564');
 }
 for(const j of leg&&!p.lotus?[2,1,0]:[0,1,2]){
  const g=bones[j];
  c.save();
  if((leg&&p.lotus)||(!leg&&j!==2)){
   c.beginPath();const radius=leg?(r.model==='axio'?25:18):(j===0?23:17);
   const a=ps[j],b=ps[j+1];
   c.translate(...a);c.rotate(direction(a,b));const before=j===0?radius:10,after=j===0?11:radius;
   c.roundRect(-before,-radius,dist(a,b)+before+after,radius*2,radius);
   c.clip();c.rotate(-direction(a,b));c.translate(-a[0],-a[1]);
  }
  bone(c,g,ps[j],ps[j+1]);c.restore();
 }
 c.restore();
}
function torso(c,r,p){
 c.save();c.translate(...p.map(p.center));c.rotate(p.tilt);c.translate(-p.center[0],-p.center[1]);
 if(r.side&&r.train){
  const [cx,cy]=p.center;
  c.save();c.translate(cx,cy);
  if(p.lie){c.scale(.4,.88)}
  c.rotate((p.moving?.13:p.sit?.08:.045)*Math.sin(p.t-.7)+(p.moving?.18:0));
  if(p.sit)c.scale(1,.57);
  c.translate(-cx,-cy);stamp(c,r.train);c.restore();
 }
 stamp(c,r.side||p.lotus?r.lap:r.torso);
 c.restore();
}
export function paint(c,r,p){
 if(r.side){
  limb(c,r,p,0,false,true);limb(c,r,p,0,true,true);
  limb(c,r,p,1,true,false);torso(c,r,p);
 }else{
  torso(c,r,p);
  if(p.lotus){limb(c,r,p,0,true,false);limb(c,r,p,1,true,false)}
  limb(c,r,p,0,false,false);
 }
 limb(c,r,p,1,false,false);
}
