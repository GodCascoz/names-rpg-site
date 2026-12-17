// Map and inspector use the same atlas frame, unmodified aspect ratio and foot pivot.
export function paint(ctx,actor,direction,x,y,size,t){
 const [i,sx,sy,w,h,dx,dy]=actor.frame(direction);
 const k=size/actor.atlas.height;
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
 ctx.drawImage(actor.images[i],sx,sy,w,h,dx*k,dy*k,w*k,h*k);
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
