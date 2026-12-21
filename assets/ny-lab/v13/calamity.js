// Reversible world-space passes. Render after the map, before the actors.
const tau=Math.PI*2,fract=x=>x-Math.floor(x);
export const disasters={quake:'Terremoto',tsunami:'Tsunami',hurricane:'Furacão',meteors:'Meteoros',eruption:'Erupção',seaquake:'Maremoto'};
const seeds=Array.from({length:144},(_,i)=>[fract(.21+i*.75488),fract(.34+i*.56984),fract(.17+i*.61803)]);
// Only constant hues are cached. Vary opacity independently for moving smoke.
const halos=new Map();
export function haze(c,x,y,r,color,opacity=1){
 let stamp=halos.get(color);
 if(!stamp){
  stamp=document.createElement('canvas');stamp.width=stamp.height=192;
  const ctx=stamp.getContext('2d'),g=ctx.createRadialGradient(96,96,0,96,96,96);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  ctx.fillStyle=g;ctx.fillRect(0,0,192,192);halos.set(color,stamp);
 }
 const alpha=c.globalAlpha;c.globalAlpha=alpha*opacity;
 c.drawImage(stamp,x-r,y-r,r*2,r*2);c.globalAlpha=alpha;
}
function line(c,path,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.stroke(path);
}
function oval(c,x,y,w,h,fill){
 c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill();
}
// Locate hotspots on the actual walkable surfaces, once per event.
export function sites(s){
 const c=document.createElement('canvas').getContext('2d');
 const list=[[s.x,s.y]];
 for(const [a,b] of seeds){
  const x=a*1536,y=b*1024;
  if(!c.isPointInPath(s.paths.boundary,x,y)||list.some(([u,v])=>Math.hypot(u-x,v-y)<170))continue;
  list.push([x,y]);if(list.length===16)break;
 }
 return list;
}
// Static fractures live on the event, so clearing or replacing it releases them.
function fissures(s,hot,dust){
 const layer=document.createElement('canvas');layer.width=1536;layer.height=1024;
 const c=layer.getContext('2d');
 if(s.mode==='damage'){c.fillStyle='#350d1235';c.fillRect(0,0,1536,1024)}
 c.clip(s.paths.boundary);
 c.fillStyle=hot?'#800d155e':dust?'#5d351b4f':'#300d1a35';c.fillRect(0,0,1536,1024);
 const path=s.paths.faults;
 c.lineJoin='bevel';
 line(c,path,'#d5a86a88',hot?21:10);
 line(c,path,'#21161c',hot?17:8);
 line(c,path,dust?'#070708':hot?'#fe4514':'#e65d28',hot?12:2);
 if(hot)line(c,path,'#ffab34',6);
 return layer;
}
function debris(c,s){
 const hot=s.mode==='eruption',dust=s.mode==='quake';
 s.bed??=fissures(s,hot,dust);
 c.drawImage(s.bed,0,0);
 if(hot){
  c.save();c.clip(s.paths.boundary);
  c.globalAlpha*=.75+.23*Math.sin(s.t*4);
  c.lineJoin='bevel';line(c,s.paths.faults,'#fff17f',3+1.5*Math.sin(4*s.t));
  c.restore();
 }
 for(const [i,[x,y]] of s.sites.entries()){
  const t=s.t+i;
  if(dust){
   const k=fract(t*.39);
   haze(c,x+k*56,y-k*80,45+85*k,'#edc68d99');
   for(let j=0;j<(s.eco?4:8);j++){
    const [a,b,r]=seeds[8*i+j],f=fract(t*.71+r);
    const u=x+(a-.5)*165,v=y+(b-.5)*52-112*f*(1-f)*a;
    oval(c,u,v,5+9*r,4+r*6,'#392c2a');oval(c,u-2,v-3,3+7*r,2+3*r,'#916b50');
   }
   continue;
  }
  if(i===0&&s.mode==='damage')continue;
  const scale=.65+.33*Math.sin(i*18.6);
  c.save();c.translate(x,y);c.scale(scale,scale);
  oval(c,0,0,64,15,'#2a1220aa');
  for(let j=0;j<(s.eco?3:6);j++){
   const f=fract(t*.33+j/(s.eco?3:6));
   haze(c,f*76+15*Math.sin(5*f+i),-42-f*225,38+f*73,'#1c141d',1-f);
  }
  haze(c,0,-32,110,'#ff5406d0');
  for(let j=0;j<5;j++){
   const u=(j-2)*14,h=43+17*Math.sin(t*6+j)+28*(1-Math.abs(j-2)/2);
   const tip=u+14*Math.sin(t*4+j)+10;
   c.fillStyle=j%2?'#ffbd27':'#fb4b12';c.beginPath();c.moveTo(u-17,0);
   c.bezierCurveTo(u-21,-h*.4,tip+7,-h*.5,tip,-h);
   c.quadraticCurveTo(u+35,-h*.15,u+9,0);c.fill();
   oval(c,u,-12,8,16,'#ffed87');
  }
  c.restore();
 }
}
function surge(c,s){
 const front=s.mode==='tsunami',t=s.t;
 c.save();
 if(front){c.translate(0,1024);c.rotate(-Math.PI/2)}
 const width=front?1024:1536,depth=front?1536:1024;
 const level=front?depth*(1.24-fract(t/8+.26)*1.5):depth*(.66+.2*Math.sin(t*1.65));
 const wave=new Path2D();
 const crest=x=>level+19*Math.sin(x*.012+t*2)+8*Math.cos(x*.051-t*3)+3*Math.sin(x*.129);
 wave.moveTo(0,crest(0));
 for(let x=4;x<=width;x+=4)wave.lineTo(x,crest(x));
 const water=new Path2D(wave);water.lineTo(width,depth+60);water.lineTo(0,depth+60);water.closePath();
 const g=c.createLinearGradient(0,level-30,0,level+370);
 g.addColorStop(0,'#cbfeffe6');g.addColorStop(.13,'#168eaccf');g.addColorStop(.46,'#094780be');g.addColorStop(1,'#0b3a6469');
 c.fillStyle=g;c.fill(water);
 line(c,wave,'#7fe6f693',front?45:23);line(c,wave,'#e0ffff',7);
 for(let i=0;i<(s.eco?44:116);i++){
  const [a,b,r]=seeds[i],x=a*width,f=fract(b+t*.82);
  const edge=crest(x);
  oval(c,x,edge-f*(1-f)*(front?215:90),2+5*r,2+6*r,'#efffffba');
  oval(c,x,edge+f*370,4+22*r,1+3*r,'#b3faff69');
 }
 c.restore();
 if(!front){
  for(let i=0;i<4;i++){
   const r=fract(t*.48+i*.25)*850;
   c.strokeStyle='#b9f8ff9d';c.lineWidth=4;c.beginPath();c.ellipse(s.x,s.y,r,r*.36,0,0,tau);c.stroke();
  }
 }
}
function vortex(c,s){
 const {x,y,t}=s;
 c.fillStyle='#10183369';c.fillRect(0,0,1536,1024);
 for(let i=0;i<38;i++){
  const f=i/37,u=x+f*Math.sin(t+f*3)*135,v=y-550*f,r=42+295*f*f;
  oval(c,u,v,r,r*.24,'#26374773');
  const a=t*4+i*.53;
  if(i%3===0)haze(c,u+Math.cos(a)*r*.8,v,r*.46,'#8bafbf68');
  c.beginPath();c.ellipse(u,v,r,r*.27,0,a,a+4.2);c.lineWidth=6+f*12;
  c.strokeStyle=i%2?'#d3f0ff78':'#7899b79a';c.stroke();
 }
 for(let i=0;i<(s.eco?42:135);i++){
  const [a,b,k]=seeds[i],r=62+k*945,q=a*tau+t*(2-k);
  const u=x+Math.cos(q)*r,v=y+Math.sin(q)*r*.43-b*330;
  c.beginPath();c.ellipse(x,y-b*330,r,r*.43,0,q-.18,q);
  c.strokeStyle='#d3edff7d';c.lineWidth=1.8;c.stroke();
  if(i%4===0)oval(c,u,v,8,4,'#533b2b');
 }
}
function shower(c,s){
 const volcano=s.mode==='eruption';
 c.fillStyle=volcano?'#7b190e57':'#48173352';c.fillRect(0,0,1536,1024);
 if(volcano){
  haze(c,s.x,s.y-190,320,'#ff4e07b0');
  for(let i=0;i<13;i++){
   const k=fract(s.t*.22+i/13);
   haze(c,s.x+k*160,s.y-160-k*470,65+k*145,'#25151ded');
  }
 }
 for(let i=0;i<(volcano?(s.eco?22:56):(s.eco?6:12));i++){
  const [a,b,k]=seeds[i],f=fract(s.t*(volcano?.6:.37)+a);
  const [x,y]=s.sites[i%s.sites.length];
  if(!volcano&&f<.18){
   haze(c,x,y,130*(1-f/.19),'#ffb327');
   oval(c,x,y,f*470,f*145,'#fd8d1b72');
  }
  const u=volcano?s.x+f*(b-.5)*980:x+(1-f)*620;
  const v=volcano?s.y-4*f*(1-f)*(140+k*420):y-(1-f)*950;
  const dx=volcano?( .5-b)*61:105,dy=volcano?(1-2*f)*80:-161;
  if(u< -120||u>1656||v< -30||v>1054)continue;
  const g=c.createLinearGradient(u,v,u+dx,v+dy);
  g.addColorStop(0,'#fff5a8');g.addColorStop(.28,'#ff671a');g.addColorStop(1,'#ef220000');
  c.strokeStyle=g;c.lineWidth=volcano?5:16;c.beginPath();c.moveTo(u,v);c.lineTo(u+dx,v+dy);c.stroke();
  haze(c,u,v,volcano?17:47,'#ff870c');oval(c,u,v,volcano?4:9,volcano?4:10,'#fff7bf');

 }
}
export function calamity(c,s){
 c.save();c.globalAlpha=s.power;
 if(s.mode==='tsunami'||s.mode==='seaquake')surge(c,s);
 else if(s.mode==='hurricane')vortex(c,s);
 else{
  if(s.mode!=='meteors')debris(c,s);
  if(s.mode==='meteors'||s.mode==='eruption')shower(c,s);
 }
 c.restore();
}
