// Coordinates are in a 500-unit high stage, horizontally centred on the sprite.
// Each signed front mask follows the inside of the arm, then the outer contour.
// Profile masks are independent: asymmetrical costumes are never mirrored.
import {canvas} from './core.js';
export const profiles={
 verbena:{
 f:[0,40,122,52,182,68,237,72,278,21,222,22,345,23,455,24,489],
 a:[37,108,30,134,32,154,37,178,50,215,56,240,58,289,91,289,99,116,51,106],
 p:[8,3,119,6,181,15,236,18,278,3,226,10,339,5,455,39,488],
 b:[-11,115,-2,101,13,107,16,135,14,164,20,208,21,228,31,251,27,286,5,286,4,245,3,217,-4,193,-8,163],
 leg:[0,209,31,222,28,286,26,316,17,350,16,409,18,441,64,495,-24,500,-17,433,-7,393,-6,345,1,309],skirt:306,trail:-5
 },
 noctis:{
 f:[0,59,126,76,182,88,241,82,279,24,231,36,330,54,455,70,489],
 a:[53,125,42,145,50,172,58,190,69,221,73,242,64,269,67,288,91,300,122,287,115,130,80,128],
 p:[17,3,125,7,182,26,244,28,279,19,227,16,332,2,452,54,487],
 b:[-21,126,25,124,24,149,22,175,28,198,39,235,46,264,39,294,17,293,14,250,7,221,-12,201,-9,176],
 leg:[-9,220,59,225,94,495,-22,500,-30,352,-7,311],skirt:225,trail:-13
 },
 apostelwein:{
 f:[4,43,119,49,163,62,217,80,258,19,229,17,337,13,456,15,491],
 a:[38,96,33,130,35,154,42,177,48,194,51,219,60,237,74,238,68,265,88,270,112,236,91,133,53,92],
 p:[7,0,120,1,171,1,220,9,266,-1,223,0,332,-12,451,27,489],
 b:[-21,125,-15,102,0,95,14,102,19,129,11,146,13,175,19,207,14,219,21,233,18,241,22,267,16,280,-3,280,-5,244,-21,240,-12,217,-15,201,-12,180,-9,147],
 leg:[-16,309,25,309,47,493,-45,496,-42,343],skirt:325,trail:-38
 },
 promethea:{
 f:[0,49,125,61,182,81,239,85,279,24,224,35,341,45,459,51,489],
 a:[45,102,36,123,35,152,47,181,54,201,66,231,72,263,75,291,112,287,98,122,57,95],
 p:[10,-6,120,-5,180,5,240,10,280,5,226,1,341,-11,454,29,489],
 b:[-27,121,-19,100,0,95,18,108,13,128,8,146,7,179,14,201,16,241,22,255,19,288,-2,289,-6,265,-10,228,-16,188,-17,149],
 leg:[-10,215,59,227,76,497,-47,499,-39,388,-18,338,-8,288],skirt:268,trail:-14
 },
 wanda:{
 f:[-20,42,131,46,188,63,251,69,282,18,230,18,343,12,459,11,490],
 a:[36,115,35,137,34,170,38,189,48,220,52,245,49,269,57,301,85,300,78,246,61,220,52,196,54,157,54,117],
 p:[86,73,132,72,192,70,250,75,285,85,227,84,340,79,454,107,490],
 b:[57,118,69,107,88,117,94,154,94,199,88,247,98,286,67,293,60,260,57,200,53,152],
 leg:[76,214,121,223,128,496,51,495,61,370,63,300],skirt:231,trail:63
 },
 axio:{
 f:[0,56,193,68,238,78,295,78,338,24,299,32,379,37,458,51,489],
 a:[54,172,46,190,44,217,51,236,61,266,65,291,59,322,68,354,111,352,111,185,65,163],
 p:[22,5,193,2,246,7,308,14,343,22,294,21,381,17,455,46,487],
 b:[-15,201,-11,183,0,176,18,178,32,192,27,214,22,239,23,266,22,302,31,325,25,355,-1,356,-4,318,-12,279,-15,243],
 leg:[-5,289,70,290,71,499,-13,499,-19,353],skirt:297,trail:-11
 }
};
export const joints=['Ombro','Cotovelo','Pulso','Mão','Quadril','Joelho','Tornozelo','Pé'];
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
export const rot=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
export const joint=(points,i,sign=1)=>[points[0]+points[i*2+1]*sign,points[i*2+2]];
export const half=([x,y])=>[x*.5,y*.5];
const unit=1.6;
function surface(w){
 const cv=canvas(Math.round(w*unit),800);
 const c=cv.getContext('2d',{willReadFrequently:true});c.scale(unit,unit);c.translate(w/2,0);return c;
}
function copy(c){
 const g=surface(c.canvas.width/unit);g.putImageData(c.getImageData(0,0,c.canvas.width,c.canvas.height),0,0);return g;
}
function region(c,coords,cut=false){
 const g=surface(c.canvas.width/unit);
 g.beginPath();for(let i=0;i<coords.length;i+=2)g.lineTo(coords[i],coords[i+1]);g.closePath();
 g.clip();g.save();g.resetTransform();g.drawImage(c.canvas,0,0);g.restore();
 if(cut){c.save();c.clip(new Path2D(coords.reduce((s,v,i)=>s+(i%2?' ':i?' L':'M')+v,'')+'Z'));c.clearRect(-750,0,1500,500);c.restore()}
 return g;
}
function tile(c,top=0,bottom=500){
 const w=c.canvas.width,h=c.canvas.height;
 const y=Math.max(0,Math.floor(top*unit)),end=Math.min(h,Math.ceil(bottom*unit));
 if(y>=end)return null;
 const a=c.getImageData(0,y,w,end-y).data;let l=w,r=-1,t=end,b=-1,n=0;
 for(let i=3;i<a.length;i+=4)if(a[i]>50){
  const x=(i>>2)%w,j=y+Math.floor((i>>2)/w);
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,j);b=Math.max(b,j);n++;
 }
 if(!n)return null;
 const cv=canvas(r-l+1,b-t+1);cv.getContext('2d').drawImage(c.canvas,-l,-t);
 return {cv,x:(l-w/2)/unit,y:t/unit,w:cv.width/unit,h:cv.height/unit,n};
}
// Interpolate only the narrow band hidden beneath a near limb. The rest
// of the reference is preserved, including transparent negative spaces.
function cleanBody(c){
 const w=c.canvas.width,h=c.canvas.height,I=c.getImageData(0,0,w,h),p=I.data;
 const seen=new Uint8Array(w*h),q=new Uint32Array(w*h);
 for(let i=0;i<w*h;i++){
  if(seen[i]||p[i*4+3]<45)continue;
  let a=0,n=1;seen[i]=1;q[0]=i;
  while(a<n){
   const k=q[a++];
   for(let y=-w;y<=w;y+=w)for(let x=-1;x<=1;x++){
    const j=k+x+y;
    if(!seen[j]&&p[j*4+3]>=45){q[n++]=j;seen[j]=1}
   }
  }
  if(n<1250)for(let m=0;m<n;m++)p[q[m]*4+3]=0;
 }
 c.putImageData(I,0,0);
}
function mend(c,pts,from,to,radius,model){
 const W=c.canvas.width,img=c.getImageData(0,0,W,800),p=img.data;
 for(let j=Math.max(0,Math.floor(from*unit));j<Math.min(to*unit,800);j++){
  const y=j/unit;
  let k=1;while(k<5&&y>pts[k+3])k+=2;
  const f=Math.max(0,Math.min(1,(y-pts[k+1])/(pts[k+3]-pts[k+1]||1)));
  const mid=Math.round(W/2+unit*(pts[k]*(1-f)+pts[k+2]*f));
  let l=mid,r=mid;
  const solid=x=>x>=0&&x<W&&p[(j*W+x)*4+3]>140;
  while(l>0&&!solid(l))l--;
  while(r<W-1&&!solid(r))r++;
  const L=solid(l)&&mid-l<52*unit,R=solid(r)&&r-mid<52*unit;
  if(!L&&!R)continue;
  if(y>pts[10]+30&&model!=='apostelwein'&&model!=='verbena')continue;
  const start=L?l:Math.max(0,r-radius*unit),stop=R?r:Math.min(W-1,l+radius*unit);
  for(let x=Math.floor(start)+1;x<stop;x++){
   const q=(j*W+x)*4;
   if(p[q+3]>140)continue;
   const u=L?l:r,v=R?r:l,d=(x-start)/(stop-start);
   const tone={axio:[207,195,185],promethea:[167,105,53],wanda:[100,19,41],verbena:[106,64,46],noctis:[46,42,48],apostelwein:[141,58,74]}[model];
   for(let z=0;z<3;z++)p[q+z]=(p[(j*W+u)*4+z]*(1-d)+p[(j*W+v)*4+z]*d)*.22+tone[z]*(.44+.37*Math.sin(d*3.14));
   p[q+3]=255;
  }
 }
 c.putImageData(img,0,0);
}
function segment(c,pts,start){
 return [0,1,2].map(i=>{
  const a=pts[start+i],b=pts[start+i+1],pad=i===2?5:8;
  return {a,b,art:tile(c,i?a[1]-pad:0,i===2?500:b[1]+pad)};
 });
}
function adapt(coords,orig,now){
 return coords.map((v,i)=>{
  const y=coords[i|1];let k=1;while(k<5&&y>orig[k+3])k+=2;
  const t=Math.min(1,Math.max(0,(y-orig[k+1])/(orig[k+3]-orig[k+1])));
  const a=k+(i%2),b=a+2;
  return v+(now[a]-orig[a])*(1-t)+(now[b]-orig[b])*t;
 });
}
export function cutRig(im,model,side=false,custom){
 const cfg=profiles[model],key=side?'p':'f',orig=cfg[key],m=custom||orig;
 const width=im.width*500/im.height;
 const src=surface(width);src.drawImage(im,-width/2,0,width,500);
 const body=copy(src),arms=[],legs=[];
 const pts=[-1,1].map(sign=>joints.map((_,j)=>side?[m[1+2*j],m[2+2*j]]:joint(m,j,sign)));
 const mask=adapt(side?cfg.b:cfg.a,orig,m);
 for(const [idx,s] of [-1,1].entries()){
  if(side&&idx===1){arms.push(arms[0]);break}
  const path=side?mask:mask.map((v,i)=>i%2?v:m[0]+s*v);
  const c=region(body,path,!(side&&model==="wanda"));
  arms.push(segment(c,pts[idx],0));
 }
 if(side&&model!=="wanda")mend(body,m,m[2]-9,Math.min(m[8],m[10]+10),28,model);
 if(!side)cleanBody(body);
 // In this drawing the right hand covers the tail. Preserve the tail behind the hand.
 if(!side&&model==='noctis'&&body.getImageData(Math.round((width/2-84)*unit),Math.round(317*unit),1,1).data[3]>90){
  body.save();body.globalCompositeOperation='destination-over';body.lineCap='round';
  for(const [x,w,col] of [[0,10,'#2c1820'],[0,7,'#9f3437'],[-2,1.7,'#f58464']]){
   body.beginPath();body.moveTo(-55+x,258);body.quadraticCurveTo(-69+x,283,-79+x,307);
   body.strokeStyle=col;body.lineWidth=w;body.stroke();
  }
  body.restore();
 }
 const torso=tile(body);
 let train=null,lap=null;
 if(side){
  const leg=region(body,cfg.leg,false);
  if(cfg.skirt<m[10]+10)region(body,cfg.leg,true);
  legs.push(segment(leg,pts[0],4));legs.push(legs[0]);
  const t=cfg.trail,y=cfg.skirt;
  if(cfg.skirt>m[10]+10)region(body,[-450,y,450,y,450,500,-450,500],true);
  train=tile(region(body,[-450,y,t+12,y,t+12,500,-450,500],true));
  if(['verbena','promethea'].includes(model))train=tile(region(src,[-450,m[10]-4,t,m[10]-4,t,y,t-5,model==="promethea"?345:448,-450,model==="promethea"?345:448]));
  lap=tile(body,0,y+4);
 }else{
  for(const [idx,s] of [-1,1].entries()){
   const p=pts[idx],u=m[0];
   const y=cfg.skirt>m[10]+20?cfg.skirt:m[10];
   const path=[u,y,u+s*42,y,p[5][0]+s*17,p[5][1],p[6][0]+s*15,p[6][1]-20,p[7][0]+s*24,500,u,500];
   legs.push(segment(region(body,path),p,4));
  }
  lap=tile(body,0,m[10]+17);
 }
 return {side,model,m,pts,src:tile(src),torso,arms,legs,train,lap,skirt:cfg.skirt,width};
}
