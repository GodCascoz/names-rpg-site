import {environment,castShadow,groundLight,lighting,weather} from '../v11/atmosphere.h18.js?rev=84d0e7d';
import {bounds,shapes} from './world.h18.js?rev=afaed6b';
import {models,walkCycle,pace} from './figure.h18.js?rev=afaed6b';
const colors={wall:'#ff847c',mask:'#c7a3ff',deck:'#9cdcff',stair:'#ffc57a',slope:'#ffd870',layer:'#faa9dd',start:'#fff4c5'};
function line(c,p,close=true){
 c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath();
}
function dot(c,[x,y],r,fill){
 c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,7);c.fill();
}
function piece(c,o,img){
 const [x,y,r,b]=bounds(o.pts);c.save();line(c,o.pts);c.clip();c.drawImage(img,x,y,r-x,b-y);c.restore();
}
export function render(c,s,t){
 const {map:m,hero:a,art,images,geo,fig,mode,player}=s;
 const {width:w,height:h}=c.canvas;c.clearRect(0,0,w,h);
 if(mode==='avatar'){
  const x=w*.5,y=h*.83,size=Math.min(h*.63,w*.55);
  c.strokeStyle='#487a795e';c.lineWidth=2;
  for(let n=1;n<=4;n++){c.beginPath();c.ellipse(x,y,size*n*.19,size*n*.047,0,0,7);c.stroke()}
  c.fillStyle='#95d0c3';c.font='22px system-ui';
  for(let i=0;i<=a.height;i+=.5){
   const v=y-i*size/a.height;c.fillText(i+' m',24,v);c.beginPath();c.moveTo(95,v);c.lineTo(w-30,v);c.stroke();
  }
  fig.draw(c,a,images,x,y,size,s.dir,s.motion,t);
  if(s.guide&&a.views.some(Boolean)){
   c.strokeStyle='#ffd892';c.setLineDash([6,7]);
   for(const dy of [1-a.head,a.legs]){c.beginPath();c.moveTo(x-size*.48,y-size*dy);c.lineTo(x+size*.48,y-size*dy);c.stroke()}
   c.beginPath();c.moveTo(x,y);c.lineTo(x,y-size*a.legs);c.stroke();c.setLineDash([]);
  }
  return;
 }
 if(!art)return;
 c.drawImage(art,0,0,w,h);
 const editing=mode==='world',u=s.unit,cos=Math.cos(m.angle*Math.PI/180);
 const project=p=>[p[0],p[1]-Math.max(0,geo.elevation(p))*m.ppm*cos];
 for(const o of m.parts)if(o.type==='layer'&&!o.front&&images.has(o.file))piece(c,o,images.get(o.file));
 const sky=environment(m,t);
 if(s.surfaceMap!==m){
  s.surfaceMap=m;
  s.floors=m.parts.filter(o=>o.type==='floor'||o.type==='deck'||o.type==='stair'||o.type==='slope').map(o=>o.pts);
 }
 groundLight(c,sky,m,s.floors);
 const chars=m.parts.filter(o=>o.type==='npc').map(o=>({at:o.pts[0],profile:models[o.model],dir:0}));
 if(player)chars.push(player);
 for(const q of chars.sort((v,r)=>v.at[1]-r.at[1])){
  const [x,y]=project(q.at);
  const size=(q.profile.meters||q.profile.height)*m.ppm*cos;
  castShadow(c,sky,x,y,size);
  c.save();c.fillStyle='#15152180';c.beginPath();c.ellipse(x,y,size*.25,size*.075,0,0,7);c.fill();c.restore();
  fig.draw(c,q.profile,images,x,y,size,q.dir,q.route?.length?'walk':'idle',t,q.phase);
  for(const o of m.parts)if(o.type==='mask'&&q.at[1]<bounds(o.pts)[3]){
   c.save();line(c,o.pts);c.clip();c.drawImage(art,0,0,w,h);c.restore();
  }
 }
 for(const o of m.parts)if(o.type==='layer'&&o.front&&images.has(o.file))piece(c,o,images.get(o.file));
 lighting(c,sky,w,h);
 c.fillStyle='rgba(6,12,40,'+m.night+')';c.fillRect(0,0,w,h);
 for(const o of m.parts){
  const [x,y]=o.pts[0],r=o.radius;
  if(o.type==='light'||o.type==='fx'){
   const glow=c.createRadialGradient(x,y,0,x,y,r);
   glow.addColorStop(0,o.color+(o.type==='fx'?'ae':'90'));glow.addColorStop(1,o.color+'00');
   c.fillStyle=glow;c.fillRect(x-r,y-r,2*r,2*r);
   if(o.type==='fx')for(let j=0;j<14;j++)dot(c,[x+Math.sin(j*9+t)*r*.5,y-r*((j/14+t*.3)%1)],u*1.5,o.color);
  }
 }
 weather(c,sky,w,h,u);
 if(editing&&s.mesh){
  c.fillStyle='#b3f9db9e';
  for(const [x,y] of geo.mesh().values())c.fillRect(x,y,2*u,2*u);
 }
 c.lineWidth=u*1.45;c.font='600 '+12*u+'px system-ui';
 m.parts.forEach((o,i)=>{
  const p=i===s.sel&&s.drag?s.drag:o.pts,active=i===s.sel;
  const ink=active?'#ffdf86':colors[o.type]||'#7ef8d3';
  if(Object.hasOwn(shapes,o.type)){
   if(!editing)return;
   line(c,p);c.fillStyle=ink+'25';c.fill();c.strokeStyle=ink;c.stroke();
   if(active)for(const q of p)dot(c,q,u*4,ink);
  }else if(editing||['portal','object','npc','sound'].includes(o.type)){
   let [x,y]=p[0];if(!editing&&o.type==='npc')y-=m.ppm*models[o.model].meters;
   dot(c,[x,y],6*u,'#071924');dot(c,[x,y],4*u,ink);
   const width=c.measureText(o.name).width+12*u,left=Math.max(0,Math.min(w-width,x+8*u));
   c.fillStyle='#061421e8';c.fillRect(left,y-19*u,width,19*u);c.fillStyle=ink;c.fillText(o.name,left+6*u,y-5*u);
  }
 });
 if(editing){
  const [x,y]=m.origin;
  c.strokeStyle='#fff2cb';line(c,[[x-u*10,y],[x+u*10,y]],false);c.stroke();line(c,[[x,y-u*10],[x,y+u*10]],false);c.stroke();
  if(s.pending.length){line(c,s.pending,false);c.strokeStyle='#ffdf86';c.stroke();for(const q of s.pending)dot(c,q,4*u,'#ffdf86')}
 }
}
export function advance(player,geo,dt){
 let budget=dt*pace.walk;
 while(player.route.length&&budget>0){
  const q=player.route[0],p=player.at,dist=geo.distance(p,q);
  const dx=q[0]-p[0],dy=q[1]-p[1];
  if(dist>.001)player.dir=(Math.round(Math.atan2(-dx,dy)*4/Math.PI)+8)%8;
  player.phase=(player.phase+Math.min(dist,budget)/walkCycle(player.profile))%1;
  if(dist<=budget){player.at=player.route.shift();budget-=dist}
  else{player.at=[p[0]+dx*budget/dist,p[1]+dy*budget/dist];break}
 }
}
