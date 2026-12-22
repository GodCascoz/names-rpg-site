import {foot,seatPose} from './support.h18.js?rev=afaed6b';

function oval(ctx,x,y,rx,ry,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI);ctx.fill();
}
// Single-user fitting stool. Always behind the original cloak, legs and tail.
function stool(ctx,seat,size){
 ctx.save();ctx.scale(size,size);ctx.translate(seat.x,seat.y);
 ctx.globalAlpha=seat.alpha;
 const y=-seat.height;
 oval(ctx,0,0,.183,.066,'#180f19a8');
 oval(ctx,0,-.017,.132,.04,'#17131a');
 oval(ctx,0,-.029,.12,.034,'#75503a');
 oval(ctx,0,-.034,.105,.028,'#312735');
 ctx.fillStyle='#1b1521';ctx.fillRect(-.044,y,.088,-y-.03);
 ctx.fillStyle='#94633e';ctx.fillRect(-.026,y,.014,-y-.03);
 oval(ctx,0,-.061,.055,.016,'#cc9550');
 oval(ctx,0,y+.046,.165,.06,'#211722');
 oval(ctx,0,y+.03,.171,.061,'#c79555');
 oval(ctx,0,y+.019,.177,.063,'#361c2a');
 oval(ctx,0,y+.003,.172,.063,'#ba6854');
 oval(ctx,0,y,.162,.055,'#713042');
 ctx.restore();
}

// Map and inspector use the same atlas frame, unmodified aspect ratio and foot pivot.
export function paint(ctx,actor,direction,x,y,size,t,skin=actor.skin){
 ctx.save();ctx.translate(x,y);
 ctx.strokeStyle=actor.model.color;
 ctx.lineWidth=size*.018;
 if(actor.aura||actor.action==='hero'){
  ctx.save();ctx.scale(size,size);ctx.translate(0,-.52);
  const halo=ctx.createRadialGradient(0,0,.18,0,0,.72+.04*Math.sin(t*.005));
  halo.addColorStop(0,actor.model.color+'98');halo.addColorStop(1,actor.model.color+'00');
  ctx.fillStyle=halo;ctx.fillRect(-.8,-.8,1.6,1.6);
  if(actor.action==='hero'){
   ctx.strokeStyle='#ffe2a5';ctx.lineWidth=.012;
   for(let n=0;n<16;n++){ctx.rotate(Math.PI/8);ctx.beginPath();ctx.moveTo(0,.39);ctx.lineTo(0,.57+n%2*.12);ctx.stroke()}
  }
  ctx.restore();
 }
 const seat=seatPose(actor,direction);
 if(seat)stool(ctx,seat,size);
 if(actor.state==='walk'||actor.state==='run'){
  const sole=foot(actor,direction);
  ctx.translate(sole.shiftX*size,sole.shiftY*size);
  oval(ctx,sole.x*size,sole.y*size,.073*size,.022*size,'#130e1c99');
 }
 if(skin)skin(ctx,actor,direction,size);
 else{
  const [i,sx,sy,w,h,dx,dy]=actor.frame(direction),k=size/actor.atlas.height;
  ctx.drawImage(actor.images[i],sx,sy,w,h,dx*k,dy*k,w*k,h*k);
 }
 if(actor.action==='cast'){
  const angle=direction*Math.PI/4;
  ctx.translate(-Math.sin(angle)*size*.48,(-.56+Math.cos(angle)*.24)*size);
  ctx.rotate(actor.actTime*3);
  const radius=size*.33*Math.sin(actor.actTime*Math.PI/1.4);
  ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke();
  for(let i=0;i<2;i++){
   ctx.rotate(Math.PI/3);ctx.beginPath();
   for(let j=0;j<3;j++){ctx.rotate(2*Math.PI/3);ctx.lineTo(0,radius)}
   ctx.closePath();ctx.stroke();
  }
 }else if(actor.action==='surprise'){
  ctx.fillStyle='#ffe0a1';ctx.strokeStyle='#140f19';ctx.font='bold '+size*.36+'px Georgia';
  ctx.textAlign='center';ctx.strokeText('!',0,-size*1.04);ctx.fillText('!',0,-size*1.04);
 }
 ctx.restore();
}
