import {rot,sub,add,half,dist} from './rig.js';
export const actions=[
 ['wave','Acenar',2.8],['surprise','Surpresa',2.5],['sit','Sentar',4],['lie','Deitar',5],
 ['run','Correr',.72],['walk','Andar',1.16],['fly','Voar',3.4],
 ['lotus','Meditar',5.2],['float','Meditar • flutuar',5.2],
 ['spark','Conjurar • energia',2.5],['spell','Conjurar • magia',3.5],['mind','Conjurar • telepatia',3.6],['portal','Conjurar • portal',3.8],
 ['burst','Descontrole',3.4],['guard','Proteção',2.8]
];
export const lateral=new Set(['walk','run','fly','sit','lie']);
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const step=(u,a,b)=>ease((u-a)/(b-a));
const windowed=(u,a,b,c,d)=>step(u,a,b)*(1-step(u,c,d));
export const tau=2*Math.PI;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const polar=(ang,length)=>[Math.sin(ang)*length,Math.cos(ang)*length];
function chain(start,angles,lens){
 const ps=[start];angles.forEach((a,i)=>ps.push(add(ps[i],polar(a,lens[i]))));return ps;
}
function solve(a,t,l,r,sign){
 const d=dist(a,t),v=sub(t,a),q=Math.min(l+r-.01,Math.max(Math.abs(l-r)+.01,d));
 const unit=d?[v[0]/d,v[1]/d]:[0,1];
 const x=(l*l-r*r+q*q)/(2*q),y=Math.sqrt(Math.max(0,l*l-x*x))*sign;
 return [a,add(a,[unit[0]*x-unit[1]*y,unit[1]*x+unit[0]*y]),add(a,[unit[0]*q,unit[1]*q])];
}
const lengths=p=>p.slice(1).map((b,i)=>dist(p[i],b));
export function pose(rig,key,u){
 const t=u*tau,w=Math.sin(t),v=Math.cos(t),fast=key==='run',moving=fast||key==='walk',flight=key==='fly',lie=key==='lie',sit=key==='sit',lotus=['lotus','float'].includes(key);
 const center=half(add(rig.pts[0][4],rig.pts[1][4]));
 const [cx,cy]=center;
 const factor=(cy-rig.m[2])/105;
 const full=windowed(u,0,.19,.78,1),wind=windowed(u,.05,.29,.48,.59),blast=windowed(u,.48,.6,.79,.99);
 let tilt=0,base=[0,0],feet=[],amplitude=0;
 if(moving){
  tilt=(fast?.205:.067)+Math.sin(2*t-.7)*(fast?.032:.016);
  const planting=fast?.35:.61;
  const legs=rig.pts.map((p,i)=>{
   const phase=(u+i*.5)%1;
   const gait=tau*phase;
   const lens=lengths(p.slice(4)),sum=lens[0]+lens[1];
   const swing=phase<planting?0:Math.sin(Math.PI*(phase-planting)/(1-planting));
   const stride=(fast?.40:.246)*sum;
   const x=phase<planting?stride*(1-2*phase/planting):stride*(2*ease((phase-planting)/(1-planting))-1)-swing*stride*.45;
   const height=(fast?.887:.941)*sum+sum*(fast?.043:.018)*Math.cos(2*gait+.6);
   const ankle=[cx+x,cy+height-swing*sum*(fast?.36:.157)];
   const ps=solve(center,ankle,lens[0],lens[1],-1);
   const angle=-(fast?1.12:.65)*swing*(1-.6*Math.cos(gait));
   ps.push(add(ps[2],rot(sub(p[7],p[6]),angle)));
   return ps;
  });
  const drop=493-Math.max(...legs.map(ps=>ps[3][1]))-(fast?17*Math.max(0,-Math.cos(2*t-1.95)):0);
  base=[0,drop];feet=legs.map(ps=>ps.map(a=>add(a,base)));
 }else if(flight){
  tilt=1.01+.059*w;base=[-22,-42+14*w];amplitude=1;
 }else if(sit){
  const p=rig.pts[0];
  tilt=.06+.021*w;
  base=[-47,dist(p[4],p[5])*.99];
 }else if(lie){
  tilt=-Math.PI/2+.01*w;base=[10,(rig.model==="axio"?403:433)-cy+1.5*v];
 }else if(lotus){
  const z=key==='float'?69+16*w:0;
  base=[0,415-cy-z];tilt=.014*v;
 }else{
  tilt=key==='wave'?.051*full:key==='surprise'?-.04*full:key==='burst'?.04*wind*Math.sin(t*7):.012*w;
  base=[0,0];
 }
 const map=p=>add(add(center,base),rot(sub(p,center),tilt));
 const arms=[];
 for(const [i,s] of [-1,1].entries()){
  const p=rig.pts[i],shoulder=map(p[0]),lens=lengths(p.slice(0,4)),rest=Math.atan2(p[3][0]-p[2][0],p[3][1]-p[2][1]);
  let path;
  if(rig.side){
   let angles;
   const phase=t+i*Math.PI;
   if(moving){
    const a=-Math.cos(phase+.34)*(fast?.85:.47);
    angles=[a-(fast?.51:.15),a+(fast?.94:.30),a+(fast?1.05:.36)];
   }else if(flight){
    angles=i?[1.73+.08*v,1.56+.06*w,1.59+.11*w]:[-.9+.09*v,-.61+.1*w,-.71];
   }else if(sit)angles=[.07+.02*w,.94+.05*v,1.15+.03*v];
   else angles=i?[1.56,1.28,1.4]:[-1.67,-2.65,-2.70];
   path=chain(shoulder,angles,lens);
   if(!moving){
    const lensL=lengths(p.slice(4));
    if(flight)feet.push(chain(map(p[4]),[-tilt+.22*s,-tilt-.23+s*.19,-tilt+.2],lensL));
    else if(lie)feet.push(chain(map(p[4]),[1.57+.09*s,1.58-.055*s,2.63],lensL));
    else feet.push(chain(map(p[4]),[1.56+.02*s,-.04+.1*s,Math.atan2(p[7][0]-p[6][0],p[7][1]-p[6][1])],lensL));
   }
  }else{
   const r=lens[0]+lens[1],origin=map(p[2]),a=shoulder[0],b=shoulder[1];
   let target=origin,amount=full,hand=rest,elbow=s;
   const aim=(x,y,h)=>{target=[a+s*r*x,b+r*y];hand=h*s};
   switch(key){
    case 'wave':
     if(i)aim(.49+.14*Math.sin(t*3),-.22+.045*Math.cos(t*3),2.93+.52*Math.sin(t*3+.75));
     else amount=0;break;
    case 'surprise':aim(.28+.045*v,-.12+.03*w,3.47);break;
    case 'guard':
     target=[cx-s*r*.23,b+r*(i?.13:.07)];hand=-s*2.37;break;
    case 'burst':{
     const hold=[cx+s*(rig.model==='axio'?61:36)+wind*3*Math.sin(t*10),b-r*.20];
     target=mix(hold,[a+s*r,b-r*.1],blast);amount=Math.max(wind,blast,windowed(u,.08,.3,.73,.98));hand=s*(3.62-blast*2.05);break;
    }
    case 'spark':aim(-.18+.41*step(u,.42,.58),.52+.13*Math.sin(t*2),-1.9);break;
    case 'spell':aim(.24+.30*Math.sin(t*2+s),.31+.31*Math.cos(t*2+s),2.1+.72*Math.sin(t*2+s));break;
    case 'mind':target=[cx+s*(rig.model==='axio'?62:36),b-r*(.16+.024*v)];hand=s*3.52;break;
    case 'portal':aim(.3+.46*Math.cos(t),.31+.45*w,1.4+t);break;
    case 'lotus':case 'float':aim(.38,.78+.035*w,-1.63+.14*v);amount=1;break;
   }
   const reach=mix(origin,target,amount);
   path=solve(shoulder,reach,lens[0],lens[1],-elbow);
   if(['wave','surprise','mind','burst'].includes(key)&&amount>0){
    // Fold up on the outside of the body. Interpolate rotations rather
    // than passing through a singular position at the shoulder.
    const goal=solve(shoulder,target,lens[0],lens[1],s);
    if(key==='mind'||key==='burst'){
     const k=key==='mind'?0:blast;
     const a=.64+.06*v;
     const e=add(shoulder,polar(s*a,lens[0]));
     // Foreshortening at the temples keeps both elbows below the ears.
     goal[1]=mix(e,goal[1],k);
    }
    const angles=goal.slice(1).map((x,j)=>{
     const d=sub(x,goal[j]),a=sub(map(p[j+1]),map(p[j]));
     let end=Math.atan2(d[0]*s,d[1]);
     if(end<-.35)end+=tau;
     if(key==='burst'&&blast>.1&&end>4.9)end-=tau;
     const start=Math.atan2(a[0]*s,a[1]);
     return s*(start+(end-start)*amount);
    });
    path=chain(shoulder,angles,lens);
    if(['mind','burst'].includes(key)){
     const k=key==='mind'?0:blast;
     path[2]=mix(path[2],target,amount*(1-k));
    }
   }
   if(key==='portal'||key==='spell'){
    const orbit=key==='portal'?t:2*t+s;
    const a=key==='portal'?.93:.84;
    const goal=[a+.33*Math.cos(orbit),-1.67+.54*Math.sin(orbit)];
    path=chain(shoulder,goal.map((v,j)=>{
      const d=sub(p[j+1],p[j]);
      return s*(v*amount+(1-amount)*Math.atan2(s*d[0],d[1]));
    }),lens);
    hand=s*(-1.51+.47*Math.sin(orbit+.38));
   }
   if(amount===0)path=[shoulder,map(p[1]),origin];
   let angle=rest+Math.atan2(Math.sin(hand-rest),Math.cos(hand-rest))*amount;
   if(['wave','mind','surprise','burst'].includes(key)&&amount>0)angle=rest+(hand-rest)*amount;
   path.push(add(path[2],polar(angle,lens[2])));
   if(lotus){
    const leg=p.slice(4),hip=map(leg[0]),ls=lengths(leg);
    const ankle=add(map(center),[-s*38,i?11:27]);
    const knee=[hip[0]+s*ls[0]*.93,hip[1]+ls[0]*.57];
    feet.push([hip,knee,ankle,add(ankle,[-s*ls[2]*.8,-ls[2]*.48])]);
   }
  }
  arms.push(path);
 }
 return {map,tilt,base,center,arms,feet,lotus,moving,flight,lie,sit,t,u,full,wind,blast,key,factor,amplitude};
}
