import {vec,line,clamp} from './mesh.js';
import * as T from 'three';
const PI=Math.PI;
const types={
 vespa:{frequency:6.4,spread:.68,lag:.32,k:450,damp:32,anchors:[133,18],upper:[0,0,.25,9,.68,17,.9,11,1,0],lower:true},
 borboleta:{frequency:1.58,spread:1.02,lag:.62,k:106,damp:14,anchors:[154,10],upper:[0,0,.23,11,.64,18,.89,13,1,0],lower:true},
 harpia:{frequency:1.18,spread:.94,lag:.92,k:74,damp:10,anchors:[121,16]}
};
const TAU=2*PI;
export function appendages({cfg,front,rear,side,hip,spine,hipY,bone,register,meshData}){
 const chain=[],kind=types[cfg.wing];
 const weight=(ids,t)=>{
  const h=clamp(t)*(ids.length-1),i=Math.floor(h);
  return [ids[i],ids[Math.min(ids.length-1,i+1)],h-i];
 };
 function join(name,parent,coords,s,group){
  const ids=[];
  coords.forEach(([x,y,z],i)=>{
   const idx=bone(name+s+'_'+i,parent,s*x,y,z);
   ids.push(idx);chain.push({group,name:name+s+'_'+i,s,i,pos:0,vel:0});parent=idx;
  });return ids;
 }
 if(kind)for(const s of [-1,1]){
  const [y0,x0]=kind.anchors;
  const harpy=cfg.wing==='harpia',bee=cfg.wing==='vespa';
  const ids=join('asa',spine,harpy?[[x0,y0,-29],[55,108,-37],[100,195,-40]]:[[x0,y0,-28],[53,y0-40,-32],[87,y0-80,-39]],s,'wing');
  for(const lobe of kind.lower?[0,1]:[0]){
   const data=meshData(),n=30,m=8;
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    const t=i/n,u=j/m;let x,y,z,w;
    if(harpy){
     const edge=[0,1,87,.10,0,212,.23,4,303,.43,28,304,.64,51,388,.82,61,416,1,63,431];
     const top=[0,0,114,.20,28,94,.42,56,80,.55,88,98,.75,122,194,.87,112,333,1,63,431];
     x=line(edge,t,3,1)*(1-u)+line(top,t,3,1)*u;
     y=line(edge,t,3,2)*(1-u)+line(top,t,3,2)*u;
     w=clamp((y-110)/270*.68+x/240);
     z=-32-10*Math.sin(PI*u)-25*t;
    }else{
     const dx=(bee?(lobe?81:107):(lobe?68:96)),dy=(bee?(lobe?58:-126):(lobe?15:-106));
     const width=line(kind.upper,t)*(lobe?.78:1)*(bee?1:1.29),k=(2*u-1)*width;
     x=x0+t*dx-k*dy/Math.hypot(dx,dy);y=y0+t*dy+k*dx/Math.hypot(dx,dy);
     w=t;z=-18-26*t-7*Math.sin(PI*u)+(lobe?-4:0);
    }
    data.point(vec(s*x,y,z),rear.uv(-s*x,y),weight(ids,w));
   }
   data.faces(n+1,m,s===1);
   register('Asa '+cfg.wing,data,rear,harpy?{}:{transparent:true,opacity:bee?.77:.9,alphaTest:.12,depthWrite:false});
  }
 }
 if(cfg.tail){
  const ax=cfg.tail==='axolote';
  const pts=ax?[[0,315,-18],[14,338,-63],[51,370,-99],[80,411,-117],[77,447,-100],[46,466,-58]]:[[0,226,-21],[-44,232,-54],[-84,272,-81],[-109,323,-86],[-110,373,-59],[-77,418,-27]];
  const spline=new T.CatmullRomCurve3(pts.map(p=>vec(...p)));
  const frame=spline.computeFrenetFrames(50,false);
  const ids=join('cauda',hip,pts,1,'tail'),data=meshData();
  for(let i=0;i<=50;i++)for(let j=0;j<=12;j++){
   const t=i/50;
   const a=j*TAU/12;
   const r=line(ax?[0,18,.35,26,.64,19,.84,9,1,.8]:[0,6,.75,4,.78,14,.92,8,1,0],t);
   const tx=ax?line([0,-25,.25,-39,.45,-58,.63,-67,.8,-63,.91,-52,1,-35],t):line([0,-9,.18,-35,.39,-57,.57,-63,.75,-58,1,-38],t);
   const v=spline.getPointAt(t),u=frame.normals[i],b=frame.binormals[i];
   v.addScaledVector(u,Math.sin(a)*r);v.addScaledVector(b,Math.cos(a)*r*(ax?.60:.9));
   data.point(v,side.uv(tx+r*Math.sin(a)*.68,ax?317+t*145:215+t*188),weight(ids,t));
  }
  data.faces(51,12);register('Cauda',data,side);
 }
 if(cfg.cape){
  const a=cfg.cape,top=a[0],h=a.at(-2)-top;
  const ids=join('manto',top<150?spine:hip,[0,.32,.66,1].map(t=>[0,top+h*t,-31-42*t]),1,'cloth');
  if(cfg.id==='madona'){
   // Two trails of petals wrap around the thighs and taper independently.
   // The artwork is sampled beside the legs, never across both of them.
   for(const s of [-1,1]){
    const cloth=meshData(),n=34,m=22;
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
     const t=i/n,u=j/m,phi=u*2.18-.67;
     const bottom=line([0,278,.21,306,.36,339,.45,319,.68,381,.8,350,1,334],u);
     const y=206+t*(bottom-206),w=line([206,34,234,46,286,71,323,90,352,83,382,63],y);
     const x=s*w*Math.cos(phi)*(1-.17*t),z=-w*Math.sin(phi)*(1+t*.22)-t*19+Math.sin(u*21)*t*4;
     const left=line([206,-6,226,-20,247,-32,269,-47,295,-58,317,-68,339,-69,355,-54,382,-45],y);
     const right=line([206,36,226,36,243,12,275,11,285,23,300,47,313,33,330,-9,346,-21,363,-28,382,-30],y);
     const ux=right+(left-right)*(.14+u*.69);
     cloth.point(vec(x,y,z),side.uv(ux,y),weight(ids,(y-206)/185));
    }
    cloth.faces(n+1,m,s<0);register('Pétalas',cloth,side);
   }
  }else{
  const data=meshData(),n=35,m=32;
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const t=i/n,u=j/m*2-1,yp=top+t*h;
   const x=line(a,yp)*u,y=yp-(cfg.id==='wanda'?38:12)*t**3*u*u;
   const z=-37-54*t+u*u*22+Math.sin(u*16)*4*t;
   data.point(vec(x,y,z),rear.uv(-x,y),weight(ids,t));
  }
  data.faces(n+1,m);register('Manto',data,rear);
  }
 }
 function update(nodes,t,flight,stride,wind,dt,reset){
  // Damped elastic response integrated at <= 1/120 s, even on a slow display.
  const sub=Math.max(1,Math.ceil(Math.min(dt,.066)*120)),h=Math.min(dt,.066)/sub;
  for(const a of chain){
   const b=nodes[a.name],i=a.i,s=a.s;
   let goal,k=48,damp=9;
   if(a.group==='wing'){
    const beat=Math.sin(TAU*t*kind.frequency-i*kind.lag);
    goal=(.06*Math.sin(t*2-i*.51)+flight*kind.spread*(beat+.18*Math.cos(2*t*TAU*kind.frequency)))*[.69,.32,.24][i];
    k=kind.k;damp=kind.damp;
   }else if(a.group==='tail'){
    goal=(.107+.125*stride)*Math.sin(t*(2+stride*2)-i*.58);
   }else goal=.033*Math.sin(t*3-i*.67)+(.074*stride+.1*flight)*Math.cos(t*4-i*.73)+wind*.038;
   if(reset){a.pos=goal;a.vel=0}
   for(let j=0;j<sub;j++){a.vel+=((goal-a.pos)*k-damp*a.vel)*h;a.pos+=a.vel*h}
   if(a.group==='wing'){
    const harpy=cfg.wing==='harpia';
    b.rotation.y=s*(a.pos+(i===0?.19:0));
    b.rotation.z=s*(harpy?(.46*flight+(i===0?.15:0)+a.pos*.70):a.pos*.38);
    b.rotation.x=-flight*.09-(harpy?.07:.025);
   }else if(a.group==='tail'){
    b.rotation.y=a.pos;b.rotation.x=.039*Math.sin(t*2-i*.58)+.07*flight;
   }else b.rotation.x=a.pos+.13*flight;
  }
 }
 return {update,chain};
}
