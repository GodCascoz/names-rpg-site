// One disposable, map-aligned texture. Never read back the map pixels.
let cached;
const tau=2*Math.PI;
function dot(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
}
function winter(c,x,y,k){
 c.save();c.translate(x,y);c.scale(k,k);
 c.fillStyle='#15313955';c.beginPath();c.ellipse(0,1,39,9,0,0,tau);c.fill();
 c.fillStyle='#693e25';c.fillRect(-5,-24,10,24);
 for(let i=0;i<4;i++){
  const y=-12-i*19,w=35-5*i;
  for(const [rise,color] of [[0,'#113937'],[5,'#287061'],[13,'#e7f5ff']]){
   const r=w-rise*.6;
   c.beginPath();c.moveTo(0,y-43);c.lineTo(r,y-rise);
   c.quadraticCurveTo(0,y+7-rise,-r,y-rise);c.closePath();
   c.fillStyle=color;c.fill();
  }
  for(let j=-1;j<2;j++)dot(c,j*w*.66,y-5+j*3,3.1,['#ff4358','#ffd85e','#fff9c3'][(i+j+1)%3]);
 }
 c.fillStyle='#ffd560';c.beginPath();
 for(let j=0;j<10;j++){
  const r=j%2?4:10;c.lineTo(r*Math.sin(j*tau/10),-112-r*Math.cos(j*tau/10));
 }
 c.fill();c.restore();
}
function decorate(c,posts,points,floor){
 for(const [x,y,k] of posts){
  c.save();c.translate(x,y+24*k);c.scale(k,k);
  c.lineWidth=7;c.strokeStyle='#164f3f';c.beginPath();c.arc(0,0,13,0,tau);c.stroke();
  for(let j=0;j<9;j++)dot(c,13*Math.cos(tau*j/9),13*Math.sin(tau*j/9),2.5,j%2?'#ffe89e':'#de3743');
  c.restore();
 }
 const trees=[];
 for(const [x,y] of points){
  if(trees.some(([a,b])=>Math.hypot(x-a,y-b)<265)||c.isPointInPath(floor,x,y-24))continue;
  winter(c,x,y,.75+y/3200);trees.push([x,y]);
  if(trees.length===6)break;
 }
}
function texture(map,floor,posts,kind){
 const layer=document.createElement('canvas');layer.width=1536;layer.height=1024;
 const c=layer.getContext('2d'),wet=kind==='wet',sand=kind==='sand';
 const points=[];
 let seed=761;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 c.save();c.drawImage(map,0,0,1536,1024);c.globalCompositeOperation='source-in';
 c.fillStyle=wet?'#12356c40':sand?'#d08a3973':'#a7d2f155';c.fillRect(0,0,1536,1024);
 if(!wet){
  c.globalCompositeOperation='source-atop';c.fillStyle=sand?'#ffcf82':'#faffff';c.fillRect(0,0,1536,1024);
  c.globalCompositeOperation='destination-out';c.globalAlpha=.77;c.drawImage(map,0,7,1536,1024);
 }
 c.restore();c.save();c.clip(floor);
 c.fillStyle=wet?'#14284369':sand?'#dda24ec9':'#e0f2ffd9';c.fillRect(0,0,1536,1024);
 for(let i=0;i<1450;i++){
  const x=rand()*1536,y=rand()*1024;
  if(!c.isPointInPath(floor,x,y))continue;
  points.push([x,y]);
  const w=14+rand()*62,h=3+rand()*13;
  if(wet){
   if(points.length>42)break;
   c.save();c.beginPath();c.ellipse(x,y,w,h,-.08,0,tau);
   c.ellipse(x+w*.48,y+4,w*.74,h*.68,.04,0,tau);c.clip();
   c.fillStyle='#accfeebd';c.fillRect(x-w,y-24,2.5*w,50);
   c.translate(x,y);c.scale(1,-.36);c.globalAlpha=.58;
   c.drawImage(map,-x,-y,1536,1024);c.fillStyle='#eaffff';c.fillRect(-w*.7,1,w*.9,3);
   c.restore();
  }else{
   c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x,y-h*2,x+w,y-4);
   c.quadraticCurveTo(x+w*.2,y+h,x-w,y);
   c.fillStyle=sand?'#ad63263d':'#82b6db45';c.fill();
   c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x,y-h*2,x+w,y-4);
   c.lineWidth=sand?1.6:4;c.strokeStyle=sand?'#ffe3a88a':'#ffffffbd';c.stroke();
  }
 }
 c.restore();
 if(kind==='Inverno')decorate(c,posts,points,floor);
 return layer;
}
export function terrain(c,e,map,floor,posts){
 const kind=({Tempestade:'wet',Chuva:'wet',Neve:'snow',Nevasca:'snow',Inverno:'Inverno','Tempestade de areia':'sand'})[e.climate];
 if(!kind||!e.strength){cached=null;return}
 if(cached?.map!==map||cached.kind!==kind)cached={map,kind,layer:texture(map,floor,posts,kind)};
 c.save();c.globalAlpha=e.strength;c.drawImage(cached.layer,0,0);c.restore();
}
