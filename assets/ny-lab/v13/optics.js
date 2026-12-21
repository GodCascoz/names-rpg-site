// Map-space light, distortion and damage passes. No writes to map art or collision data.
const tau=2*Math.PI;
const frac=x=>x-Math.floor(x);
const motes=Array.from({length:108},(_,i)=>[frac(.17+i*.618034),frac(i*.75488+.43),frac(.29+i*.41421)]);
const hex=new Path2D();
for(let i=0;i<6;i++)hex.lineTo(28*Math.cos(i*tau/6),28*Math.sin(i*tau/6));
hex.closePath();
function glow(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,'transparent');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function ring(c,x,y,r,ink){
 c.strokeStyle=ink;c.beginPath();c.arc(x,y,r,0,tau);c.stroke();
}
function seal(c,t,r,palette,eco){
 c.save();c.rotate(t*.17);
 const [lit,hot]=palette;
 c.lineWidth=1.6;ring(c,0,0,r,lit);ring(c,0,0,r*.94,hot);
 c.strokeStyle=lit;c.lineWidth=1.15;
 c.beginPath();
 const count=eco?36:72;
 for(let i=0;i<count;i++){
  const a=i*tau/count,l=r*(i%6===0?.82:.9);
  c.moveTo(l*Math.cos(a),l*Math.sin(a));c.lineTo(r*.94*Math.cos(a),r*.94*Math.sin(a));
 }
 c.stroke();
 for(let i=0;i<6;i++){
  c.rotate(tau/6);
  ring(c,r*.54,0,r*.4,lit+'a0');ring(c,r,0,3,hot);
 }
 c.rotate(-t*.52);c.beginPath();
 for(let i=0;i<10;i++){
  const a=i*tau/10,l=r*(i%2?.36:.8);
  c.lineTo(Math.cos(a)*l,Math.sin(a)*l);
 }
 c.closePath();c.stroke();
 c.restore();
}
function cosmic(c,s){
 const {t,x,y,colors,eco}=s;
 c.translate(x,y);c.globalCompositeOperation='lighter';
 const r=137+Math.sin(t*1.4)*4;
 c.save();c.scale(1,.48);glow(c,0,0,r*1.5,colors[0]+'70');
 seal(c,t,r,colors,eco);c.restore();
 const beam=c.createLinearGradient(0,-y,0,0);
 beam.addColorStop(0,colors[0]+'00');beam.addColorStop(.76,colors[0]+'2b');beam.addColorStop(1,colors[1]+'80');
 c.fillStyle=beam;
 for(let i=-2;i<=2;i++){
  const u=i*31+Math.sin(t+i)*5;
  c.beginPath();c.moveTo(u-12,0);c.lineTo(u+10,0);
  c.lineTo(u*1.9+69,-y);c.lineTo(u*1.9+59,-y);c.fill();
 }
 c.translate(0,-182);glow(c,0,0,105,colors[0]+'6c');
 c.save();c.scale(.87,1);seal(c,-t*.67,71,colors,eco);c.restore();
 glow(c,0,0,21,colors[1]);
 c.lineWidth=1;
 for(let i=0;i<4;i++){
  c.beginPath();c.strokeStyle=colors[0]+'78';
  c.ellipse(0,0,138,27+i*9,t*.23+i*.87,0,tau);c.stroke();
 }
}
function space(c,s,camera){
 const {t,x,y,eco}=s;
 c.fillStyle='#11134e65';c.fillRect(0,0,1536,1024);
 glow(c,x,y-87,375,'#4874f270');
 const total=eco?28:76;
 c.lineWidth=1.05;
 let lastX,lastY;
 for(let i=0;i<total;i++){
  const [a,b,k]=motes[i];
  const u=i<28?x+Math.cos(i*.84+t*.09)*(134+251*k):1536*frac(a+t*(.002+k*.004)+(camera.x-768)*k*.00016);
  const v=i<28?y-125+Math.sin(i*.84+t*.09)*(114+165*b):1024*frac(b+t*.003+(camera.y-512)*k*.00019);
  if(i&&i%4&&i<36&&Math.hypot(u-lastX,v-lastY)<540){
   c.beginPath();c.moveTo(lastX,lastY);c.lineTo(u,v);c.strokeStyle='#bcbaff66';c.stroke();
  }
  if(i%6===0)glow(c,u,v,16,'#8bd3ffba');
  c.fillStyle='#ecfbff';c.fillRect(u,v,1.4+2*k,1.4+2*k);
  lastX=u;lastY=v;
 }
 c.translate(x,y-48);c.scale(1,.41);seal(c,t*.6,134,s.colors,eco);
}
function rewrite(c,s,map){
 const {x,y,t,eco}=s;
 // The moving boundary displaces only the original environment inside each facet.
 const cy=y-73,radius=94+Math.min(1,t/2)*182+Math.sin(t*1.4)*13;
 const step=eco?1.55:1;
 c.translate(x,cy);glow(c,0,0,radius+66,'#bf155d8a');
 c.lineWidth=1.4;
 const m=Math.ceil((radius+32)/(42*step));
 for(let i=-m;i<=m;i++)for(let j=-m;j<=m;j++){
  const u=i*42*step,v=(j+.5*(i&1))*48.5*step;
  const d=Math.hypot(u,v),edge=Math.abs(radius-d);
  if(d>radius+30||u+x<0||u+x>1536||v+cy<0||v+cy>1024)continue;
  const pulse=.5+.5*Math.sin(t*2+i*3.1+j*.8);
  c.save();c.translate(u,v);c.scale(step,step);
  if(edge<37){
   if(!eco){
    c.save();c.clip(hex);
    const dx=12*Math.sin(t*1.9+i),dy=7*Math.cos(t*1.4+j);
    c.drawImage(map,x+u-32+dx,cy+v-32+dy,64,64,-32,-32,64,64);c.restore();
   }
   c.fillStyle=pulse>.55?'#ff406676':'#932de25e';c.fill(hex);
   c.strokeStyle='#ffb2cb';c.stroke(hex);
   c.translate(2,0);c.strokeStyle='#76e9ff94';c.stroke(hex);
  }else{
   c.fillStyle=pulse>.7?'#ae1c5e50':'#751e4838';c.fill(hex);
   c.strokeStyle='#ff749841';c.stroke(hex);
  }
  c.restore();
 }
}

export function damagePath(surfaces,x,y){
 const boundary=new Path2D(),faults=new Path2D();
 for(const p of surfaces){
  boundary.moveTo(...p[0]);
  for(const q of p)boundary.lineTo(...q);
  boundary.closePath();
 }
 for(let i=0;i<11;i++){
  const a=i*tau/11;
  let u=x,v=y;faults.moveTo(x,y);
  for(let j=0;j<8;j++){
   const [k,l]=motes[i*8+j],dir=a+(k-.5)*1.38;
   u+=Math.cos(dir)*(13+24*l);v+=Math.sin(dir)*(8+14*l);
   faults.lineTo(u,v);
   if(j===3||j===6){
    faults.lineTo(u+Math.cos(dir+1.2)*28,v+Math.sin(dir+1.2)*16);faults.moveTo(u,v);
   }
  }
 }
 return {boundary,faults};
}
function damage(c,s){
 const {boundary,faults}=s.paths;
 const {x,y,t,eco}=s;
 c.fillStyle='#350d1235';c.fillRect(0,0,1536,1024);
 c.save();c.clip(boundary);
 glow(c,x,y,224,'#190e19ec');
 c.lineJoin='bevel';
 c.strokeStyle='#180e18';c.lineWidth=6;c.stroke(faults);
 c.strokeStyle='#ff7228c9';c.lineWidth=1.55;c.stroke(faults);
 for(let i=0;i<(eco?13:35);i++){
  const [a,b,k]=motes[i];
  const u=x+Math.cos(a*tau)*(32+b*171),v=y+Math.sin(a*tau)*(30+b*81),r=3+k*9;
  c.fillStyle='#281d25';c.strokeStyle='#95554b';c.lineWidth=1;
  c.beginPath();c.moveTo(u-r,v);c.lineTo(u-r*.6,v-r*.64);c.lineTo(u+r*.72,v-r*.56);
  c.lineTo(u+r,v);c.lineTo(u+r*.2,v+r*.48);c.closePath();c.fill();c.stroke();
 }
 c.restore();
 for(let i=-1;i<=1;i++){
  const ax=x+i*68,ay=y-13-Math.abs(i)*19;
  const count=eco?6:12;
  for(let j=count-1;j>=0;j--){
   const k=frac(j/count+t*.27+.16*i),u=ax+k*(58+Math.sin(t+7*k+i)*23);
   glow(c,u,ay-40-k*229,32+58*k,'rgba(14,11,21,'+(.76*(1-k))+')');
  }
  glow(c,ax,ay-14,93,'#ff5108b8');
  for(let j=0;j<(eco?4:8);j++){
   const u=ax+Math.sin(j*5.29)*29,v=ay+Math.cos(j*4)*6;
   const h=(32+24*Math.sin(t*3.7+i+j)+22*motes[j][1])*(i===0?1.38:1);
   const tip=u+6+Math.sin(t*4+j)*10;
   c.beginPath();c.moveTo(u-11,v);
   c.bezierCurveTo(u-21,v-h*.46,tip+4,v-h*.49,tip,v-h);
   c.bezierCurveTo(tip+15,v-h*.41,u+17,v-h*.32,u+10,v);
   c.quadraticCurveTo(u,v+8,u-11,v);
   c.fillStyle=['#f43712bd','#ff7a10e0','#ffe784de'][j%3];c.fill();
  }
 }
}

export function under(c,s,map,camera){
 if(!s)return;
 c.save();c.globalAlpha=s.power;
 if(s.mode==='cosmic')cosmic(c,s);
 else if(s.mode==='space')space(c,s,camera);
 else if(s.mode==='hex')rewrite(c,s,map);
 else if(s.mode==='damage')damage(c,s);
 c.restore();
}

export function over(c,s){
 if(!s)return;
 const {t,mode,colors,power,x,y,eco}=s;
 const fire=mode==='damage',warp=mode==='hex';
 c.save();c.translate(x,y);c.globalCompositeOperation='lighter';
 const count=eco?22:68;
 for(let i=0;i<count;i++){
  const [a,b,k]=motes[i];
  const life=frac(a+t*(.16+.29*b)),angle=k*tau+t*.39;
  const radius=(warp?240:124)*(.32+b);
  const u=fire?(b-.5)*190+life*63:Math.sin(angle)*radius;
  const v=fire?-life*243:-life*270+Math.cos(angle)*radius*.25;
  c.globalAlpha=power*Math.sin(Math.PI*life)*.84;
  c.fillStyle=i%3?colors[0]:colors[1];
  c.fillRect(u,v,1+k*2,2+(fire?6:2)*k);
 }
 c.restore();
}
