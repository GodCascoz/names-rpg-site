import {canvas} from './core.js';
import {paint,stamp} from './paint.js';
import {actions,pose,lateral,tau} from './motion.js';
import {cutRig,profiles,dist,joints} from './rig.js';
import {material,applyForm,accents,forms} from './effects.js';
export const keys=Object.keys(forms);
export function assemble(images,model,changes={}){
 const rigs=images.map((im,i)=>im?cutRig(im,model,!!i,changes[i]):null);
 // The arm is hidden by the cape in the supplied Wanda profile.
 if(model==='wanda'&&rigs[0]&&rigs[1])rigs[1].arms=[rigs[0].arms[0],rigs[0].arms[0]];
 return rigs;
}
export function view(c,r,p){
 const scale=p.lie||p.flight?.96:1;
 c.scale(c.canvas.width/800,c.canvas.height/640);
 c.translate(400,318);c.scale(scale,scale);c.translate(-p.center[0],-245);
}
export function rigFrame(c,r){
 c.clearRect(0,0,c.canvas.width,c.canvas.height);c.save();
 c.scale(c.canvas.width/800,c.canvas.height/640);c.translate(400,65);
 stamp(c,r.src);
 const pts=r.pts[1];c.lineWidth=3;c.strokeStyle='#47dad4';c.fillStyle='#172131';
 for(const i of [0,4]){
  c.beginPath();pts.slice(i,i+4).forEach(p=>c.lineTo(...p));c.stroke();
 }
 pts.forEach(([x,y],i)=>{
  c.beginPath();c.arc(x,y,8,0,tau);c.fill();c.stroke();
  c.font='bold 16px Manrope';c.lineWidth=4;c.strokeStyle='#091526';c.strokeText(joints[i],x+16,y+4);c.fillStyle='#fff';c.fillText(joints[i],x+16,y+4);
  c.strokeStyle='#47dad4';c.fillStyle='#172131';c.lineWidth=3;
 });
 c.restore();
}
export function surface(width=800){
 const h=width*.8;return [canvas(width,h),canvas(width,h)].map(el=>el.getContext('2d',{willReadFrequently:width<500}));
}
export function draw([out,layer],r,p,form,decor=true,clock=p.t){
 const {width:w,height:h}=out.canvas;
 layer.clearRect(0,0,w,h);layer.save();view(layer,r,p);paint(layer,r,p);layer.restore();
 material(layer,form,clock);
 out.clearRect(0,0,w,h);
 if(decor){
  out.save();view(out,r,p);
  const x=p.center[0];
  out.fillStyle='#050a17a0';out.beginPath();out.ellipse(x,494,p.lie?256:p.flight?150:p.lotus?147:104,14,0,0,tau);out.fill();
  if(p.sit){
   const [a,b]=p.map(p.center);
   const y=b+21;
   out.fillStyle='#27354a';out.strokeStyle='#688095';out.lineWidth=2;
   out.fillRect(a-62,y,111,493-y);out.strokeRect(a-62,y,111,493-y);out.fillStyle='#8799af';out.fillRect(a-69,y,125,7);
  }
  out.restore();
 }
 applyForm(out,layer,form,clock);
 out.save();view(out,r,p);accents(out,p,form);out.restore();
 return out.canvas;
}
const note='Ajuste as articulações ou troque o modelo de corpo.';
function checkRig(r){
 if(!r)return 'Falta a vista. Use Revisar recortes e marque frente e perfil direito.';
 if(r.width<82||r.width>550)return 'Confira se o recorte contém uma só figura inteira.';
 for(const pts of r.pts){
  for(const [i,[x,y]] of pts.entries()){
   if(Math.abs(x)>r.width*.5+8||y<0||y>500||!Number.isFinite(x+y))return joints[i]+' fora da figura. '+note;
   if(i%4&&y<=pts[i-1][1]+4)return 'Ordem inválida em '+joints[i]+'. '+note;
  }
 }
 for(const chain of [...r.arms,...r.legs])for(const [i,b] of chain.entries()){
  if(!b.art||b.art.n<95)return 'Segmento vazio em '+joints[(r.arms.includes(chain)?0:4)+i]+'. '+note;
 }
 return '';
}
function checkPose(r,p,last){
 const paths=[...p.arms,...p.feet];
 for(const [k,ps] of paths.entries()){
  const ref=r.pts[k%2].slice(k>1?4:0);
  const prev=last&&[...last.arms,...last.feet][k];
  for(const [i,a] of ps.entries()){
   if(!a.every(Number.isFinite)||Math.abs(a[0]-p.center[0])>388||a[1]<-58||a[1]>550)return 'Ponto fora do quadro. '+note;
   if(i&&dist(a,ps[i-1])>dist(ref[i],ref[i-1])*(p.lotus&&k>1?1.92:1.68))return 'Alongamento em '+joints[(k>1?4:0)+i]+'. '+note;
   if(prev&&dist(a,prev[i])>95)return 'Salto de posição em '+joints[(k>1?4:0)+i]+'. '+note;
  }
 }
 if(p.moving&&Math.abs(Math.max(...p.feet.map(f=>f[3][1]))-493)>19)return 'Apoio dos pés irregular. Revise os tornozelos.';
 return '';
}
// Flood fill on the small silhouette only, before particles and transparent overlays.
function detached(data,w,h,n){
 const seen=new Uint8Array(w*h),stack=new Int32Array(w*h);let count=0;
 for(let z=0;z<w*h;z++){
  if(seen[z]||data[4*z+3]<56)continue;
  let at=0,size=1;stack[0]=z;seen[z]=1;
  while(at<size){
   const k=stack[at++];
   for(let y=-w;y<=w;y+=w)for(let x=-1;x<=1;x++){
    const j=k+y+x;
    if(!seen[j]&&data[4*j+3]>=56){stack[size++]=j;seen[j]=1}
   }
  }
  if(size>Math.max(14,.015*n))count++;
 }
 return count>1;
}
function pixels(c,parts=false){
 const {width:w,height:h}=c.canvas,data=c.getImageData(0,0,w,h).data;
 let n=0,total=0,border=false;
 for(let i=3;i<data.length;i+=4){
  if(data[i]<7)continue;
  n++;total+=data[i]+data[i-1]+data[i-2];
  if(i<4*w||i>=4*w*(h-1)||(i>>2)%w===0||(i>>2)%w===w-1)border=true;
 }
 return {n,total,border,split:parts&&detached(data,w,h,n)};
}
export async function battery(rigs,progress,signal){
 const buf=surface(200),results=[];
 const reasons=rigs.map(checkRig);
 for(const [i,[key,label]] of actions.entries()){
  const j=+lateral.has(key),r=rigs[j];
  let fail=reasons[j],last;
  const errors={};
  if(!fail){
   for(let n=0;n<=48;n++){
    const p=pose(r,key,n/48);
    fail=checkPose(r,p,last);last=p;
    if(fail){fail+=' Quadro '+n+'/48.';break}
   }
  }
  if(!fail){
   for(const u of [.14,.37,.62,.84]){
    const p=pose(r,key,u);
    let base;
    for(const f of keys){
     draw(buf,r,p,f,false);
     const raw=pixels(buf[1],f==='base'),final=pixels(buf[0]);
     if(f==='base')base=final;
     if(raw.split){fail='Parte solta na silhueta. Revise o recorte, as articulações ou o molde.';break}
     if(raw.n<340||final.n<85)errors[f]='Figura sem visibilidade. Confira o recorte e a transparência.';
     else if(raw.border)errors[f]='Silhueta cortada. '+note;
     else if(f!=='base'&&Math.abs(base.total-final.total)<200)errors[f]='Efeito sem alteração visual. Restaure e repita.';
    }
    if(signal.aborted)return null;
    await new Promise(ok=>setTimeout(ok,0));
   }
  }
  const row={key,label,failed:fail?keys.length:Object.keys(errors).length,reason:fail,errors};
  results.push(row);progress(i+1,row);
  if(signal.aborted)return null;
 }
 return results;
}
