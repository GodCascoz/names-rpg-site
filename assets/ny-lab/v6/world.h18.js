import {bases,reference} from '../v3/catalog.h18.js?rev=afaed6b';
import {periods,climates} from '../v11/atmosphere.h18.js?rev=84d0e7d';
import {inside,street,pavement,lane,spawn,solids,steps} from '../v2/district.h18.js?rev=84d0e7d';
import {areas,names} from '../v4/rooms.h18.js?rev=84d0e7d';
export const shapes={floor:'Área caminhável',wall:'Colisão',stair:'Escada',slope:'Rampa',deck:'Andar',mask:'Oclusão',layer:'Camada'};
export const pins={start:'Entrada',object:'Objeto',portal:'Portal',npc:'NPC',light:'Luz',sound:'Áudio',fx:'Efeito'};
export const types={...shapes,...pins};
export {bases};
export const slots=['Acessório','Capa','Asas','Cauda','Equipamento'];
export function item(type,pts){
 return {type,pts,name:types[type],z:type==='deck'?1:type==='stair'||type==='slope'?1.2:0,
  text:'',dest:0,model:reference,radius:110,color:'#ffc983',file:'',front:true};
}
export function scene(id=1){
 const a=areas[id],g=a.geometry||{floors:[street,lane],walks:pavement,solids};
 const parts=[...g.floors.map(p=>item('floor',p)),...g.walks.map(p=>({...item('deck',p),z:.13})),
  ...g.solids.map(([x,y,w,h])=>item('wall',Array.from({length:12},(_,i)=>[x+w*Math.cos(i*Math.PI/6),y+h*Math.sin(i*Math.PI/6)]))),
  ...(g.masks||[]).map(([x,y,w,h])=>item('mask',[[x-w,y-h],[x+w,y-h],[x+w,y],[x-w,y]]))];
 if(id===0)parts.push({...item('stair',steps),z:1.44});
 if(g.stairs)parts.push({...item('stair',g.walks.at(-1)),z:g.stairs.lift});
 for(const note of a.notes||[])parts.push({...item('object',[note.place]),name:note.name,text:note.story});
 parts.push(item('start',[a.entry||a.north||spawn]));
 return structuredClone({name:names[id],base:id,image:'',w:1536,h:1024,origin:[768,720],ppm:50,angle:35,
  climate:'Limpo',night:0,parts});
}
export function project(){
 return {format:'ny6.1',name:'Manhattan',maps:[scene()],hero:{name:'Dr. Axio',model:reference,anatomy:'Animal',species:'',height:1.2,
  width:1,legs:.44,build:1,head:.28,pivot:.5,views:Array(8).fill(''),gear:slots.map((name,i)=>({name,file:'',x:0,y:.66,size:.6,front:i===0||i===4}))}};
}
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const on=(a,b,p)=>Math.abs(cross(a,b,p))<1e-7&&a.every((x,i)=>(x-p[i])*(b[i]-p[i])<=0);
function intersects(a,b,c,d){
 return on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b)||
  cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0;
}
export function polygon(p){
 let area=0;
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length];
  if(Math.hypot(b[0]-a[0],b[1]-a[1])<.5)return false;
  area+=a[0]*b[1]-b[0]*a[1];
  for(let j=i+2;j<p.length;j++)if((j+1)%p.length!==i&&intersects(a,b,p[j],p[(j+1)%p.length]))return false;
 }
 return Math.abs(area)>=16;
}
export function bounds(pts){
 const x=pts.map(p=>p[0]),y=pts.map(p=>p[1]);
 return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];
}
export function terrain(m){
 const regions=m.parts.filter(o=>Object.hasOwn(shapes,o.type)&&!['mask','layer'].includes(o.type))
  .map(o=>({...o,box:bounds(o.pts)}));
 const walls=regions.filter(o=>o.type==='wall');
 function elevation(p){
  let z=-1;
  for(const {type,pts,box:[l,t,r,b],z:h} of regions){
   if(p[0]<l||p[0]>r||p[1]<t||p[1]>b||!inside(p,pts))continue;
   if(type==='wall')return -1;
   const f=(b-p[1])/(b-t);
   z=Math.max(z,type==='floor'?0:type==='slope'?h*f:type==='stair'?Math.round(h*f/.15)*.15:h);
  }
  return z;
 }
 function pass(a,b){
  if(walls.some(o=>o.pts.some((p,i)=>intersects(p,o.pts[(i+1)%o.pts.length],a,b))))return false;
  const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2));
  let last=elevation(a);
  if(last<0)return false;
  for(let i=1;i<=n;i++){
   const z=elevation([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);
   if(z<0||Math.abs(z-last)>.205)return false;
   last=z;
  }
  return true;
 }
 const step=Math.max(8,Math.ceil(Math.sqrt(m.w*m.h/21000))),nodes=new Map();
 const key=(i,j)=>i+j*10000;
 function mesh(){
  if(nodes.size)return nodes;
  for(let i=0;i*step<m.w;i++)for(let j=0;j*step<m.h;j++){
   const p=[i*step,j*step];
   if(elevation(p)>=0)nodes.set(key(i,j),p);
  }
  return nodes;
 }
 function route(a,b){
  if(pass(a,b))return [b];
  if(elevation(a)<0||elevation(b)<0)return null;
  mesh();
  const queue=[],prev=new Map();
  for(const [k,p] of nodes)if(Math.hypot(p[0]-a[0],p[1]-a[1])<step*2&&pass(a,p)){
   queue.push(k);prev.set(k,null);
  }
  for(let i=0;i<queue.length;i++){
   let k=queue[i],p=nodes.get(k);
   if(Math.hypot(p[0]-b[0],p[1]-b[1])<=step*2&&pass(p,b)){
    const path=[b];
    while(k!==null){path.push(nodes.get(k));k=prev.get(k)}
    const out=[];
    for(let v=a,j=path.length-1;j>=0;){
     let u=0;while(u<j&&!pass(v,path[u]))u++;
     v=path[u];out.push(v);j=u-1;
    }
    return out;
   }
   for(const d of [1,-1,10000,-10000,10001,-10001,9999,-9999]){
    const v=k+d;
    if(!prev.has(v)&&nodes.has(v)&&pass(p,nodes.get(v))){prev.set(v,k);queue.push(v)}
   }
  }
  return null;
 }
 const rad=m.angle*Math.PI/180;
 const metric=([x,y])=>[(x-m.origin[0])/m.ppm,(y-m.origin[1])/(m.ppm*Math.sin(rad))];
 const distance=(a,b)=>Math.hypot(...metric(a).map((v,i)=>v-metric(b)[i]),elevation(a)-elevation(b));
 return {elevation,pass,route,mesh,metric,distance,step};
}
const ok=(test,msg)=>{if(!test)throw Error(msg)};
const num=(n,l,r)=>Number.isFinite(n)&&n>=l&&n<=r;
const str=(s,n=96)=>typeof s==='string'&&s.length<=n;
export function validate(p,strict=true){
 ok(p?.format==='ny6.1'&&str(p.name)&&p.name.trim()&&Array.isArray(p.maps)&&p.maps.length>0&&p.maps.length<=12,'Projeto inválido ou sem nome.');
 const files=new Set();
 function file(s,audio=false){
  if(s==='')return;
  ok(str(s,8500000)&&(audio?/^data:audio\/(mpeg|ogg|wav);base64,/:/^data:image\/(png|jpeg|webp);base64,/).test(s),'Use apenas mídia local compatível.');
  files.add(s);
 }
 const a=p.hero;
 ok(a&&str(a.name)&&str(a.species)&&str(a.anatomy)&&bases.includes(a.model)&&num(a.height,.4,4)&&num(a.width,.6,1.6)&&num(a.legs,.25,.66)&&num(a.head,.12,.45)&&num(a.pivot,.2,.8)&&num(a.build,.7,1.4),'Medidas do avatar inválidas.');
 ok(Array.isArray(a.views)&&a.views.length===8&&Array.isArray(a.gear)&&a.gear.length===5,'Conjunto de avatar inválido.');
 for(const s of a.views)file(s);
 for(const g of a.gear){ok(str(g.name)&&num(g.x,-1,1)&&num(g.y,-.5,1.5)&&num(g.size,.05,2)&&typeof g.front==='boolean','Encaixe inválido.');file(g.file)}
 if(strict)ok(a.name.trim()&&a.head+a.legs<.96,'Ajuste o nome, a cabeça e o comprimento das pernas.');
 for(const m of p.maps){
  const point=q=>Array.isArray(q)&&q.length===2&&num(q[0],0,m.w)&&num(q[1],0,m.h);
  ok(str(m.name)&&Number.isInteger(m.base)&&areas[m.base]&&Number.isInteger(m.w)&&Number.isInteger(m.h)&&num(m.w,128,4096)&&num(m.h,128,4096)&&point(m.origin)&&num(m.ppm,10,250)&&num(m.angle,15,75)&&num(m.night,0,.85)&&climates.includes(m.climate)
   &&(m.period===undefined||periods.includes(m.period))&&(m.intensity===undefined||num(m.intensity,0,100))
   &&(m.life===undefined||typeof m.life==='boolean'),'Parâmetros do cenário inválidos.');
  file(m.image);
  ok(Array.isArray(m.parts)&&m.parts.length<=128,'Limite de 128 elementos por cenário.');
  for(const o of m.parts){
   ok(str(o.type)&&Object.hasOwn(types,o.type)&&str(o.name)&&str(o.text,240)&&bases.includes(o.model)&&num(o.z,0,12)&&num(o.radius,10,900)&&Number.isInteger(o.dest)&&typeof o.front==='boolean'&&/^#[0-9a-f]{6}$/i.test(o.color),'Elemento inválido.');
   const poly=Object.hasOwn(shapes,o.type);
   ok(Array.isArray(o.pts)&&o.pts.length<97&&o.pts.every(point)&&(poly?o.pts.length>=3:o.pts.length===1),'Coordenadas inválidas.');
   file(o.file,o.type==='sound');
   if(strict&&poly)ok(polygon(o.pts),m.name+' · '+o.name+' tem arestas cruzadas, repetidas ou área insuficiente.');
   if(strict&&o.type==='portal')ok(p.maps[o.dest]&&p.maps[o.dest]!==m,'Escolha outro cenário para o portal.');
   if(strict&&['sound','layer'].includes(o.type))ok(o.file,'Falta mídia em '+o.name+'.');
  }
  if(strict){
   const starts=m.parts.filter(o=>o.type==='start'),geo=terrain(m);
   ok(m.name.trim()&&starts.length===1&&geo.elevation(starts[0].pts[0])>=0,m.name+' · marque uma entrada sobre o piso livre.');
   for(const o of m.parts.filter(o=>['portal','npc','object'].includes(o.type)))ok(geo.route(starts[0].pts[0],o.pts[0]),m.name+' · sem percurso até '+o.name+'.');
  }
 }
 ok(files.size<=40,'Limite de 40 mídias.');
 return files;
}
export function history(initial){
 let current=initial;
 const labels=new WeakMap([[initial,'Início']]);
 const back=[],next=[];
 const save=stack=>{stack.push(current);if(stack.length>32)stack.shift()};
 return {get value(){return current},get undoable(){return back.length>0},get redoable(){return next.length>0},
  get entries(){return [...back,current,...next.slice().reverse()].map(v=>labels.get(v))},
  get position(){return back.length},
  go(n){if(!Number.isInteger(n)||n<0||n>back.length+next.length)return;
   while(back.length>n)this.undo();
   while(back.length<n)this.redo();
  },
  edit(fn,label='Edição'){const copy={...current,maps:current.maps.map(m=>({...m,origin:m.origin.slice(),
   parts:m.parts.map(o=>({...o,pts:o.pts.map(q=>q.slice())}))})),
   hero:{...current.hero,views:current.hero.views.slice(),gear:current.hero.gear.map(g=>({...g}))}};
   fn(copy);labels.set(copy,label);save(back);next.length=0;current=copy},
  undo(){if(back.length){save(next);current=back.pop()}},
  redo(){if(next.length){save(back);current=next.pop()}}};
}
