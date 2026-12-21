// Atlas coordinates are the projection of the ground plane. All costs are in metres.
export const angle=35*Math.PI/180, S=Math.sin(angle), C=Math.cos(angle), ppm=50;
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function world([u,v],z=0){
 const a=(u-768)/ppm,b=(v-720)/(ppm*S);
 return [(a+b)/Math.SQRT2,(b-a)/Math.SQRT2,z];
}
export function project([x,y,z]){
 return [768+ppm*(x-y)/Math.SQRT2,720+ppm*((x+y)*S/Math.SQRT2-z*C)];
}
export function dist(a,b){
 return Math.hypot(a[0]-b[0],(a[1]-b[1])/S,(height(a)-height(b))*ppm)/ppm;
}
export const spawn=[715,825];
export const clues=[
 {name:'Livraria',pin:[168,589],place:[245,695],face:3,
  story:'Um mapa entre dois livros marca uma casa na Bleecker Street. No lugar do número, alguém desenhou uma janela redonda.'},
 {name:'Jardim',pin:[1357,642],place:[1350,755],face:4,
  story:'Atrás do portão, duas xícaras ainda fumegam. No fundo de uma delas, as folhas de chá formam o número 177.'},
 {name:'Sanctum',pin:[957,500],place:[945,655],face:4,
  story:'A maçaneta vibra sob a sua mão. O reflexo na janela mostra uma rua que não existe no mapa.'}
];
export const lane=[[279,718],[400,532],[532,368],[558,349],[584,456],[505,676],[526,714],[320,768]];
export const pavement=[
 [[35,786],[136,736],[154,717],[255,631],[268,606],[307,584],[336,533],[383,491],[443,461],[496,377],[551,347],[519,446],[387,647],[307,730],[70,822]],
 [[502,676],[562,525],[576,582],[571,636],[625,655],[828,688],[841,717],[978,736],[1017,726],[1246,758],[1299,746],[1321,730],[1416,737],[1444,750],[1380,768],[1352,842],[1280,833],[550,705],[510,697]],
 [[70,823],[132,797],[273,873],[367,885],[327,928],[154,923],[99,861]]
];
export const street=[[74,816],[293,707],[342,632],[495,647],[505,685],[547,697],[1346,835],[1267,925],[1225,979],[987,957],[849,976],[647,947],[604,906],[367,888],[255,898]];
// Physical stair run and landing share the XY plane of the sidewalk at the bottom.
export const steps=[[858,725],[896,648],[977,651],[946,734]];
export const lamps=[[194,895,1.05],[555,680,1.04],[1273,813,.96],[455,438,.67]];
export const solids=[...lamps.map(([x,y,k])=>[x,y,20*k+8,12*k+6]),[406,491,33,19],[606,625,40,21],[815,701,22,15],[1000,728,23,14]];
// Skip distant polygons before the point-in-polygon test.
const bounds=new Map([lane,...pavement,street,steps].map(poly=>{
 const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
 return [poly,{x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}];
}));
export function inside([x,y],poly){
 const box=bounds.get(poly);
 if(box&&(x<box.x0||x>box.x1||y<box.y0||y>box.y1))return false;
 let odd=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];
  if((a[1]>y)!=(b[1]>y)&&x<a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))odd=!odd;
 }
 return odd;
}
// One grid per sandbox. Null restores the original Greenwich geometry.
let room=null,edges=[];
export function useRoom(next){
 room=next;
 // Cache edges for path planning only. Leave per-frame movement checks alone.
 edges=[];
 if(room)for(const poly of [...room.floors,...(room.walks||[])]){
  let [x,y]=poly.at(-1);
  for(const [u,v] of poly){
   edges.push({x,y,u,v,ex:u-x,ey:v-y});x=u;y=v;
  }
 }
 cells.clear();
 build();
}
export const onSteps=([x,y])=>!room&&x>=858&&x<=977&&y<=734&&y>=648&&inside([x,y],steps);
const run=([x,y])=>722+.12*(x-858)-y;
export function height(p){
 if(room){
  if(!room.walks?.some(q=>inside(p,q)))return 0;
  const a=room.stairs;
  return a && a.bottom>p[1] ? .13+a.lift*clamp((a.bottom-p[1])/(a.bottom-a.top),0,1):.13;
 }
 if(onSteps(p))return .13+clamp(run(p)/59,0,1)*1.44;
 return pavement.some(poly=>inside(p,poly))?.13:0;
}
export const screen=p=>project(world(p,height(p)));
export function pick([x,y]){
 if(room?.stairs){
  const {top,bottom,lift}=room.stairs;
  const scale=ppm*C*lift/(bottom-top),v=(y+ppm*C*.13+scale*bottom)/(1+scale);
  if(v>=top&&v<bottom&&height([x,v])>.13)return [x,v];
 }
 // Invert the stair slope and the flat landing before checking the base plane.
 const top=y+1.57*ppm*C;
 if(onSteps([x,top])&&run([x,top])>=59)return [x,top];
 const h=ppm*C*1.44/59;
 const v=(y+ppm*C*.13+h*(722+.12*(x-858)))/(1+h);
 if(onSteps([x,v])&&run([x,v])>=0)return [x,v];
 const p=[x,y+ppm*C*.13];
 return height(p)===.13?p:[x,y];
}
export function kind(p){
 if(room)return height(p)>.13?'Escadaria':height(p)?'Calçada':room.floors.some(q=>inside(p,q))?room.floorName||'Rua':'';
 if(onSteps(p))return run(p)>59?'Patamar':'Escadaria';
 if(pavement.some(q=>inside(p,q)))return 'Calçada';
 if(inside(p,street)||inside(p,lane))return 'Rua';
 return '';
}
function unobstructed(p){
 const [x,y]=p;
 return !(room?.solids??solids).some(([a,b,w,h])=>Math.abs(x-a)<w&&((x-a)/w)**2+((y-b)/h)**2<1);
}
export const allowed=p=>!!kind(p)&&unobstructed(p);
export const step=5,W=308;
const key=([x,y])=>Math.round(y/step)*W+Math.round(x/step);
export const cells=new Map();
export function build(){
 if(cells.size)return;
 for(let y=room?250:345;y<980;y+=step)for(let x=35;x<(room?1520:1450);x+=step)
  if(allowed([x,y]))cells.set(key([x,y]),[x,y]);
}
export function clear(a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.ceil(Math.hypot(dx,dy)/2);
 let z=height(a);
 for(let i=1;i<=n;i++){
  const p=[a[0]+dx*i/n,a[1]+dy*i/n],next=height(p);
  // A positive elevation already identifies the pavement or stairs.
  if(Math.abs(next-z)>.19||(!next&&!(room?room.floors.some(q=>inside(p,q)):inside(p,street)||inside(p,lane)))||!unobstructed(p))return false;
  z=next;
 }
 return true;
}
// Two adjacent samples of clear() can straddle a narrow gap at a junction.
// Check the intervals between actual polygon crossings before taking a shortcut.
function traversable(a,b){
 if(!clear(a,b))return false;
 if(!edges.length)return true;
 const dx=b[0]-a[0],dy=b[1]-a[1];
 const l=Math.min(a[0],b[0]),r=Math.max(a[0],b[0]),t=Math.min(a[1],b[1]),h=Math.max(a[1],b[1]);
 // A tangent can also clip an ellipse between two samples. Scale it to a circle.
 for(const [x,y,w,h0] of room.solids||[]){
  if(x+w<l||x-w>r||y+h0<t||y-h0>h)continue;
  const vx=dx/w,vy=dy/h0,px=(x-a[0])/w,py=(y-a[1])/h0;
  const f=(vx*px+vy*py)/(vx*vx+vy*vy);
  if(f>0&&f<1&&(px-vx*f)**2+(py-vy*f)**2<1)return false;
 }
 let cuts;
 for(const {x,y,u,v,ex,ey} of edges){
  if(x<l&&u<l||x>r&&u>r||y<t&&v<t||y>h&&v>h)continue;
  const det=dx*ey-dy*ex;
  if(!det)continue;
  const ax=x-a[0],ay=y-a[1],s=(ax*dy-ay*dx)/det;
  if(s<0||s>1)continue;
  const f=(ax*ey-ay*ex)/det;
  if(f>0&&f<1)(cuts??=[]).push(f);
 }
 if(!cuts)return true;
 cuts.sort((x,y)=>x-y);cuts.push(1);
 let start=0;
 for(const end of cuts){
  const f=(start+end)/2;
  if(end-start>1e-10&&!allowed([a[0]+dx*f,a[1]+dy*f]))return false;
  start=end;
 }
 return true;
}
function nearest(p,from){
 let best=Infinity,out;
 for(let d=0;d<=3&&!out;d++)for(let i=-d;i<=d;i++)for(let j=-d;j<=d;j++){
  const a=cells.get(key(p)+i+j*W);
  if(!a)continue;
  const f=dist(p,a);
  if(f<best&&(!from||traversable(p,a))){best=f;out=a}
 }
 return out;
}
export function path(a,b){
 build();
 if(!allowed(b))return null;
 if(traversable(a,b))return [b];
 const start=nearest(a,true),end=nearest(b,true);
 if(!start||!end)return null;
 const costs=new Map([[start,0]]),prev=new Map(),queue=[];
 function push(p,f){
  let i=queue.length;
  while(i&&queue[(i-1)>>1].f>f){queue[i]=queue[(i-1)>>1];i=(i-1)>>1}
  queue[i]={p,f};
 }
 function pop(){
  const root=queue[0],tail=queue.pop();
  if(queue.length){
   let i=0;
   while(i*2+1<queue.length){
    let j=i*2+1;
    if(queue[j+1]?.f<queue[j].f)j++;
    if(tail.f<=queue[j].f)break;
    queue[i]=queue[j];i=j;
   }
   queue[i]=tail;
  }
  return root.p;
 }
 push(start,0);
 const seen=new Set();
 while(queue.length){
  const p=pop();
  if(seen.has(p))continue;
  seen.add(p);
  if(p===end){
   const pts=[b];
   for(let v=end;v;v=prev.get(v))pts.push(v);
   const out=[];
   for(let v=a,i=pts.length-1;i>=0;){
    let j=i;
    while(j>0&&traversable(v,pts[j-1]))j--;
    v=pts[j];out.push(v);i=j-1;
   }
   return out;
  }
  for(const off of [-1,1,W,-W,W-1,W+1,1-W,-1-W]){
   const q=cells.get(key(p)+off);
   if(!q||seen.has(q))continue;
   const cost=costs.get(p)+dist(p,q);
   if(cost>=(costs.get(q)??Infinity)||!traversable(p,q))continue;
   prev.set(q,p);costs.set(q,cost);push(q,cost+dist(q,end));
  }
 }
 return null;
}
