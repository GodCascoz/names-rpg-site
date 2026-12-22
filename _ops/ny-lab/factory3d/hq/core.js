// The same pipeline runs on built-in boards and on files imported by a player.
export function canvas(w,h){
 if(typeof document==='undefined')return new OffscreenCanvas(w,h);const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
export async function decode(blob){
 if(!['image/webp','image/png','image/jpeg'].includes(blob.type)||blob.size>12*1024*1024)throw Error('Use PNG, WebP ou JPG com até 12 MB.');
 const image=await createImageBitmap(blob);
 try{
  if(image.width*image.height>20e6||Math.min(image.width,image.height)<96)throw Error('Use uma imagem de até 20 MP com pelo menos 96 px por lado.');
  const s=Math.min(1,2560/Math.max(image.width,image.height));
  const c=canvas(Math.round(image.width*s),Math.round(image.height*s));
  c.getContext('2d').drawImage(image,0,0,c.width,c.height);return c;
 }finally{image.close()}
}
const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
export function analyze(cv,tolerance=18){
 const w=cv.width,h=cv.height,ctx=cv.getContext('2d');
 const img=ctx.getImageData(0,0,w,h),data=img.data;
 const corners=[0,w-1,w*(h-1),w*h-1].map(i=>i*4);
 const alpha=corners.some(i=>data[i+3]<40);
 let clean=true;
 if(!alpha){
  const base=[0,1,2].map(c=>corners.map(i=>data[i+c]).sort((a,b)=>a-b)[1]);
  const delta=i=>Math.max(Math.abs(data[i]-base[0]),Math.abs(data[i+1]-base[1]),Math.abs(data[i+2]-base[2]));
  clean=corners.filter(i=>delta(i)<tolerance).length>=3;
  if(clean)for(let i=0;i<data.length;i+=4){
   const dif=delta(i);
   data[i+3]=Math.round(data[i+3]*clamp((dif-tolerance*.65)/Math.max(1,tolerance*.75)));
  }
 }
 const fg=new Uint8Array(w*h);
 for(let i=0;i<fg.length;i++)fg[i]=data[4*i+3]>115?1:0;
 return {w,h,img,fg,clean,alpha};
}
export function pieces(board,rect){
 const {w,h,fg}=board;
 const [x,y,rw,rh]=rect||[0,0,w,h],right=x+rw,bottom=y+rh;
 let label=0;const found=[],used=new Uint32Array(rw*rh),queue=new Int32Array(used.length);
 for(let j=y;j<bottom;j++)for(let i=x;i<right;i++){
  const k=i-x+(j-y)*rw;
  if(!fg[i+j*w]||used[k])continue;
  let at=0,n=1,l=i,t=j,r=i,b=j;
  queue[0]=k;used[k]=++label;
  while(at<n){
   const idx=queue[at++],a=idx%rw+x,c=Math.floor(idx/rw)+y;
   if(a<l)l=a;if(a>r)r=a;if(c<t)t=c;if(c>b)b=c;
   for(let yy=Math.max(y,c-1);yy<=Math.min(c+1,bottom-1);yy++){
    for(let xx=Math.max(x,a-1);xx<=Math.min(a+1,right-1);xx++){
     const p=xx-x+(yy-y)*rw;
     if(!used[p]&&fg[xx+yy*w]){used[p]=label;queue[n++]=p}
    }
   }
  }
  if(n>Math.max(12,rw*rh*.00015))found.push({x:l,y:t,w:r-l+1,h:b-t+1,n,label});
 }
 if(!rect)board.labels=used;
 return found.sort((a,b)=>b.n-a.n);
}
const part=(r,dir,title)=>({x:r.x,y:r.y,w:r.w,h:r.h,label:r.label,dir,title});
export function layout(board,template='auto'){
 const all=pieces(board),{w,h}=board;
 const base=all.filter(r=>r.h>h*.255&&r.y+r.h>h*.83&&r.w<r.h*.95).sort((a,b)=>a.x-b.x);
 const group=base.filter(r=>r.y>h*.43);
 const main=all.find(r=>r.h>h*.40&&r.y<h*.25&&r.w<r.h*.95&&r.y+r.h<h*.78);
 const make=(a,d)=>a.map((r,i)=>part(r,...d[i]));
 const F=[4,'Frente'],P=[2,'Perfil'],B=[0,'Costas'],L=[6,'Esquerda'],Q=[null,'Arte'];
 let views=[],kind='',review=false;
 if(group.length===3&&Math.min(...group.map(r=>r.h))/Math.max(...group.map(r=>r.h))>.8){
  if(template==='wanda')views=make(group,[B,P,F]).reverse();
  else views=make(group,[F,P,B]);
  if(main)views.push(part(main,...Q));
  kind='Prancha vertical';
 }else if(base.length===4&&w>h){
  views=make(base,[F,B,L,[2,'Direita']]);kind='Quatro vistas';
  review=template!=='axio';
 }else if([3,8].includes(base.length)&&w>h){
  views=make(base,base.length===3?[F,P,B]:['N','NE','L','SE','S','SO','O','NO'].map((x,i)=>[i,x]));
  kind='Faixa horizontal';review=true;
 }else{
  if(!all.length)throw Error('Nenhuma figura encontrada. Confira o fundo e o recorte.');
  const usable=all.find(r=>r.h>h*.37&&r.w<=r.h*1.25)||all[0];
  views=[part(usable,...F)];kind='Vista única';review=true;
 }
 return {views,kind,review:review||!board.clean||!board.alpha||template==='auto'||views.some(v=>v.h<320||v.x<1||v.x+v.w>=w||v.y<1||v.y+v.h>=h)};
}
// Keep anti-aliased edges, including the thin tips on a tail or a crown.
// A different label inside the rectangle belongs to another illustration.
export function extract(b,r){
 const {w,h,x,y,label}=r;
 if(w<8||h<16||x<0||y<0||x+w>b.w||y+h>b.h)throw Error('Recorte inválido. Inclua a figura inteira.');
 const c=canvas(w,h),ctx=c.getContext('2d'),pix=ctx.createImageData(w,h);
 const a=pix.data,src=b.img.data;
 let count=0,feet=0,footX=0,lo=w,hi=0,top=h,bottom=0;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=(j+y)*b.w+x+i,q=(j*w+i)*4;
  const alpha=src[k*4+3];
  if(alpha<24)continue;
  if(label&&b.labels[k]!==label){
   if(b.labels[k]||!(b.labels[k-1]===label||b.labels[k+1]===label||b.labels[k-b.w]===label||b.labels[k+b.w]===label))continue;
  }
  a[q]=src[k*4];a[q+1]=src[k*4+1];a[q+2]=src[k*4+2];a[q+3]=alpha;
  if(alpha>115){
   count++;lo=Math.min(lo,i);hi=Math.max(hi,i);top=Math.min(top,j);bottom=Math.max(bottom,j);
   if(j>h*.96){footX+=i;feet++}
  }
 }
 if(!count||count<w*h*.025)throw Error('Área vazia. Ajuste o recorte.');
 if(!feet){
  for(let j=bottom;j>=Math.max(top,bottom-Math.floor((bottom-top)*.04));j--)
   for(let i=lo;i<=hi;i++)if(a[(j*w+i)*4+3]>115){footX+=i;feet++}
 }
 ctx.putImageData(pix,0,0);
 const out=canvas(hi-lo+1,bottom-top+1);out.getContext('2d').drawImage(c,-lo,-top);
 return {cv:out,coverage:count/(out.width*out.height),feet:feet?(footX/feet-lo)/out.width:.5};
}
// Fit a static drawing to the screen proportions. Keep face and body
// continuous through a smooth transition at the collar. Never infer a pose.
function prepare(source,limit,shape){
 const h=Math.min(limit,Math.round(source.height*1.48));
 const k=h/source.height;
 const rim=Math.ceil(h*.014),extra=Math.ceil(h*shape*.135);
 const w=Math.ceil(k*source.width)+extra*2,cv=canvas(w+rim*2,h+rim*2),c=cv.getContext('2d',{willReadFrequently:true});
 c.imageSmoothingQuality='high';
 if(!shape)c.drawImage(source,rim,rim,w,h);
 else{
  const original=canvas(w-extra*2,h),g=original.getContext('2d');
  g.imageSmoothingQuality='high';g.drawImage(source,0,0,original.width,h);
  const pixels=g.getImageData(0,0,original.width,h).data;
  const out=c.createImageData(w,h),p=out.data;
  const centers=[];
  for(let j=0;j<h*.16;j+=2){
   let l=0,r=original.width-1;
   while(l<r&&pixels[(j*original.width+l)*4+3]<120)l++;
   while(r>l&&pixels[(j*original.width+r)*4+3]<120)r--;
   if(r>l)centers.push((l+r)/2);
  }
  const mid=centers.length?centers.sort((a,b)=>a-b)[centers.length>>1]:original.width*.5;
  const ow=original.width;
  for(let j=0;j<h;j++){
   const v=j/h,t=clamp((v-.14)/.17),amt=shape*(1-t*t*(3-2*t));
   const sy=clamp(j-shape*h*Math.min(v*.84,(1-v)*.193),0,h-1);
   const y=Math.floor(sy),fy=sy-y;
   const scale=1+.78*amt;
   for(let i=0;i<w;i++){
    const sx=(i-extra-mid)/scale+mid;
    if(sx<0||sx>=ow)continue;
    const l=Math.floor(sx),fx=sx-l,z=(j*w+i)*4;
    const a=(y*ow+l)*4,b=l<ow-1?a+4:a,q=y<h-1?ow*4:0;
    for(let ch=0;ch<4;ch++)
     p[z+ch]=(1-fy)*((1-fx)*pixels[a+ch]+fx*pixels[b+ch])+fy*((1-fx)*pixels[a+q+ch]+fx*pixels[b+q+ch]);
   }
  }
  c.putImageData(out,rim,rim);
 }
 return {cv,rim};
}
export const quality={ink:66,hatch:42,fit:18};
// Optical ink calibrated for the Dr. Axio reference. Coverage drives the outer
// contour. Local value changes drive the interior linework, not a binary mask.
// Measure short strokes inside opaque regions at the same output height.
// Keep each palette intact. Only vary line strength within bounded limits.
function sample(p,w,h){
 let total=0,gradient=0,fine=0;
 for(let y=2;y<h-2;y+=2)for(let x=2;x<w-2;x+=2){
  const k=(y*w+x)*4;
  if(Math.min(p[k+3],p[k-5],p[k+11],p[k+8*w+3],p[k-8*w+3])<200)continue;
  const value=j=>(54*p[j]+183*p[j+1]+19*p[j+2])/256;
  const v=value(k);
  const slope=Math.max(Math.abs(v-value(k-8)),Math.abs(v-value(k-8*w)));
  gradient+=Math.min(slope,90);total++;
  if(slope>22&&v+9<(value(k+8)+value(k-8)+value(k+8*w)+value(k-8*w))*.25)fine++;
 }
 return {line:gradient/(total||1),fine:fine/(total||1)};
}
export function measureReference(source){
 const {cv}=prepare(source,840,0);
 const {width:w,height:h}=cv;
 return sample(cv.getContext('2d').getImageData(0,0,w,h).data,w,h);
}
export function inked(source,config=quality,limit=840,reference=null){
 const ink=config.ink*.01,screen=config.hatch*.01;
 const {cv,rim}=prepare(source,limit,config.fit*.01);
 const w=cv.width,h=cv.height,c=cv.getContext('2d'),pix=c.getImageData(0,0,w,h),p=pix.data;
 const n=w*h,L=new Uint8Array(n),A=new Uint8Array(n);
 let mean=0,N=0,edges=0;
 for(let i=0;i<n;i++){
  const k=i*4;L[i]=(p[k]*54+p[k+1]*183+p[k+2]*19)>>8;A[i]=p[k+3];
  if(A[i]>180){mean+=L[i];N++;if(A[i-1]>180)edges+=Math.abs(L[i]-L[i-1])}
 }
 mean/=N||1;edges/=N||1;
 const width=Math.max(1,Math.round(h*.0027)),gap=Math.max(4,Math.round(h/116));
 const subject=reference?sample(p,w,h):null;
 const factor=reference?clamp((reference.line+10)/(subject.line+10),.84,1.24):1;
 const texture=reference?clamp(1+(reference.fine-subject.fine)*2,.82,1.22):1;
 const gain=ink*clamp((1.21-edges/55)*factor,.60,1.27);
 for(let y=width;y<h-width;y++)for(let x=width;x<w-width;x++){
  const i=y*w+x,k=i*4;
  const al=A[i],lum=L[i],m1=i-width,m2=i+width,m3=i-w*width,m4=i+w*width;
  const high=Math.max(A[m1],A[m2],A[m3],A[m4]),low=Math.min(A[m1],A[m2],A[m3],A[m4]);
  if(al<30){
   if(high>0&&ink>0){p[k]=19;p[k+1]=13;p[k+2]=24;p[k+3]=high*clamp(ink*1.3)}
   continue;
  }
  const contour=clamp((high-low)/215)*ink;
  const ambient=(L[m1]+L[m2]+L[m3]+L[m4])*.25;
  const detail=clamp((ambient-lum)/42);
  const darkness=clamp((180-lum)/120)*clamp((lum-8)/35);
  const hatch=(((x*2+y+Math.floor(lum/22))%(gap*2)<2)?1:0)+
    ((lum<97&&(x-y+gap*h)%gap===0)?.58:0);
  const lines=clamp(detail*gain*.64+darkness*screen*texture*hatch*.64+contour*.84);
  const lift=ink*clamp((120-mean)/180,0,.36)*Math.min(lum,85);
  const val=lum+lift+(lum-115)*gain*.093+gain*(lum-ambient)*.45;
  for(let ch=0;ch<3;ch++){
   const tone=val+(p[k+ch]-lum)*(1-.055*ink)+ink*(ch===0?3:ch===1?-2:-1);
   p[k+ch]=tone*(1-lines)+lines*(ch===0?22:ch===1?14:24);
  }
 }
 c.putImageData(pix,0,0);
 return {cv,rim};
}
