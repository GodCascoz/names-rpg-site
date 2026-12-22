import {tau} from './motion.js';
export const forms={base:'Original',diamond:'Diamante',water:'Líquida',fire:'Em chamas',holo:'Holográfica',ghost:'Invisível',energy:'Energia'};
const shades={diamond:'#83daff',water:'#119bdc',fire:'#ff601c',holo:'#32e7fa',ghost:'#a0e1ff',energy:'#c275ff'};
function ring(c,x,y,r,color,width=2,ratio=1){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.ellipse(x,y,r,r*ratio,0,0,tau);c.stroke();
}
function flare(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'#ffffff');g.addColorStop(.12,color);g.addColorStop(.43,color+'8d');g.addColorStop(1,color+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function glyph(c,x,y,r,color,t,n){
 c.save();c.translate(x,y);c.rotate(t);ring(c,0,0,r,color);ring(c,0,0,r*.82,color,1.4);
 for(let i=0;i<n;i++){
  c.rotate(tau/n);c.fillStyle=color;c.fillRect(r*.87,-1,r*.19,2);
  c.beginPath();c.moveTo(r*.81,0);c.lineTo(r*.81*Math.cos(tau*2/n),r*.81*Math.sin(tau*2/n));c.stroke();
 }
 c.restore();
}
// All material passes are clipped to the current skeletal pose.
export function material(c,f,t){
 if(f==='base')return;
 const w=c.canvas.width,h=c.canvas.height,color=shades[f];
 c.save();c.globalCompositeOperation='source-atop';
 c.fillStyle=color+(f==='holo'?'bd':f==='ghost'?'dc':f==='fire'?'4b':'72');c.fillRect(0,0,w,h);
 if(f==='diamond'){
  for(let x=-50;x<w;x+=43)for(let y=0;y<h;y+=47){
   const p=11*Math.sin(x*.2+y*.4);
   c.fillStyle='rgba(238,255,255,'+(.24+.23*Math.cos(t*2+x+y))+')';
   c.beginPath();c.moveTo(x+p,y);c.lineTo(x+44,y+4);c.lineTo(x+32-p,y+53);c.closePath();c.fill();
   c.strokeStyle='#dcf6ff88';c.lineWidth=1;c.stroke();
  }
 }else if(f==='fire'){
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ff420065');g.addColorStop(.6,'#ffb00051');g.addColorStop(1,'#ff3d005d');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<50;i++){
   const x=w*(i*.618%1),y=h*(1-((i*.31+t/tau*2)%1));flare(c,x+12*Math.sin(t*3+i),y,32,'#ff9b15');
  }
 }else if(f==='holo'){
  c.fillStyle='#03355780';for(let y=t*4%6;y<h;y+=6)c.fillRect(0,y,w,2.5);
  c.fillStyle='#ddffff94';c.fillRect(0,(t/tau%1)*h,w,8);
 }else if(f==='water'||f==='energy'){
  const water=f==='water';
  for(let i=0;i<25;i++){
   c.beginPath();c.strokeStyle=water?'#c5faff9c':'#ffe4ff9d';c.lineWidth=water?2.5:1.5;
   for(let j=0;j<Math.max(w,h);j+=6){
    const k=i*36+Math.sin(j*.043+t*2+i)*9+Math.sin(t*3-j*.03)*6;
    if(water)c.lineTo(j,k);else c.lineTo(k+Math.sin(j*.4+i)*3,j);
   }c.stroke();
  }
 }
 const x=w*(.5+.45*Math.cos(t));
 const g=c.createLinearGradient(x-80,0,x+80,h*.25);g.addColorStop(0,'#ffffff00');g.addColorStop(.5,'#f4ffffa0');g.addColorStop(1,'#ffffff00');
 c.fillStyle=g;c.fillRect(0,0,w,h);c.restore();
}
export function applyForm(c,layer,form,t){
 const color=shades[form],img=layer.canvas;
 c.save();
 if(color){c.shadowColor=color;c.shadowBlur=form==='fire'?16:form==='energy'?18:7}
 c.globalAlpha=form==='ghost'?.1+.045*Math.sin(t):form==='holo'?.68+.06*Math.sin(t*3):form==='water'?.82:1;
 c.drawImage(img,0,0,c.canvas.width,c.canvas.height);c.restore();
}
export function accents(c,p,form){
 const {arms,center:[x,y],t,key,full,blast}=p;
 const hands=arms.map(a=>a[3]);
 c.save();
 if(form==='fire'||form==='energy'||form==='water'){
  const anchors=[...hands,...arms.map(a=>a[0]),...p.feet.map(f=>f[1]),p.map([x,y-135]),p.map([x,y-105])];
  for(let i=0;i<anchors.length*6;i++){
   const [a,b]=anchors[i%anchors.length],k=(i*.618+t/tau*2)%1;
   c.globalAlpha=Math.sin(k*Math.PI)*.70;
   const X=a+23*Math.sin(i*7+t*2+k),Y=b+(form==='water'?1:-1)*k*54;
   if(form==='fire'){
    c.fillStyle=i%2?'#ff6b16':'#ffd14a';c.beginPath();c.moveTo(X-7,Y);c.quadraticCurveTo(X-11,Y-19,X+9*Math.cos(i+t),Y-38);c.quadraticCurveTo(X+14,Y-8,X-7,Y);c.fill();
   }
   flare(c,X,Y,form==='water'?6:form==='fire'?24:11,shades[form]);
  }
 }
 c.globalAlpha=full;
 if(key==='spark'||key==='spell'){
  hands.forEach(([a,b],i)=>{
   flare(c,a,b,key==='spell'?43:56,key==='spell'?'#ffac37':'#55e5ff');
   if(key==='spell')glyph(c,a,b,43,'#ffd688',(i?1:-1)*t,7);
   else for(let j=0;j<8;j++){
    c.strokeStyle='#e0fbff';c.lineWidth=2;c.beginPath();
    for(let k=0;k<6;k++){const u=j*tau/8+t+.25*Math.sin(k*7+t*4);c.lineTo(a+k*9*Math.cos(u),b+k*9*Math.sin(u))}
    c.stroke();
   }
  });
 }else if(key==='mind'){
  for(let i=0;i<4;i++){
   const k=(i/4+t/tau*2)%1;c.globalAlpha=full*(1-k);
   ring(c,x,85,52+106*k,'#db94ff',3,.41);
  }
  c.globalAlpha=full;flare(c,x,72,29,'#da61ff');
 }else if(key==='portal'){
  const r=(32+62*full)*(1+.03*Math.sin(t*4));
  c.save();c.translate(x,y-24);c.scale(.79,1);
  const g=c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,'#111332ac');g.addColorStop(.76,'#3f2970eb');g.addColorStop(1,'#51d8ffcf');
  c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,tau);c.fill();
  glyph(c,0,0,r,'#8cffff',-t,13);glyph(c,0,0,r*.85,'#a6a5ff',t*2,9);
  c.restore();
 }else if(key==='burst'&&blast>0){
  const k=Math.min(1,(p.u-.48)/.34);
  c.globalAlpha=blast*(1-k);flare(c,x,y-79,120+k*275,'#ffae56');
  ring(c,x,y-79,55+k*254,'#ffeea0',5);
  for(let i=0;i<30;i++){c.save();c.translate(x,y-79);c.rotate(i*tau/30);c.fillStyle='#fff2c2';c.fillRect(76+k*153,0,45+38*Math.sin(i),3);c.restore()}
 }else if(key==='surprise'){
  c.fillStyle='#ffc367';c.strokeStyle='#462838';c.lineWidth=3;c.font='600 70px Barlow';c.strokeText('!',x+86,55);c.fillText('!',x+86,55);
 }
 c.restore();
}
