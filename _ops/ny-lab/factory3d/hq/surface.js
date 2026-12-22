import * as T from 'three';
import {canvas} from './core.js';
// Project three registered drawings into a circular UV strip once. Texture
// coordinates follow the rest pose throughout the animation and GLB export.
const smooth=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
export function wrap(name,sections,panels,useSide,step=2,cfg){
 const [front,rear,side]=panels;
 const width=name==='head'?640:name==='arm'?224:name==='leg'?320:512;
 const first=sections[0].y,last=sections.at(-1).y;
 const height=Math.ceil((last-first)*step)+1;
 const image=canvas(width,height),ctx=image.getContext('2d');
 const result=ctx.createImageData(width,height),out=result.data;
 const map=new T.CanvasTexture(image);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.wrapS=T.RepeatWrapping;
 const faults=new Set();
 const cos=[],sin=[],blend=[];
 for(let x=0;x<width;x++){
  const rad=((x+.5)/width-.5)*Math.PI*2;
  cos.push(Math.cos(rad));sin.push(Math.sin(rad));
  const c=Math.abs(Math.cos(rad));
  // Only the front map may contribute pupils, lips or a visor.
  const limit=name==='head'?(cfg.id==='axio'?.28:.57):.69;
  blend.push(useSide?smooth((limit-c)/.19):0);
 }
 function offset(p,x,y){
  const w=p.cv.width,h=p.cv.height;
  const row=Math.min(h-1,Math.max(0,Math.floor(y*h/500)));
  return 4*(row*w+Math.max(0,Math.min(w-1,Math.floor(w*.5+x*h/500))));
 }
 const rows=Array.from({length:height},(_,j)=>{
  const f=j/(height-1)*(sections.length-1),i=Math.min(Math.floor(f),sections.length-2);
  const a=sections[i],b=sections[i+1],k=f-i;
  const row={};for(const prop in a)row[prop]=a[prop]+k*(b[prop]-a[prop]);return row;
 });
 function update(start=0,end=500){
  const lo=Math.max(0,Math.floor((start-first)*step)),hi=Math.min(height,Math.ceil((end-first)*step)+1);
  for(let j=lo;j<hi;j++){
   const {mid,r,y,sy,sz,sr,x,back}=rows[j];
   for(let i=0;i<width;i++){
    const scale=name==='body'?.85:name==='arm'?.79:name==='skirt'?.86:name==='leg'?.92:.975;
    const k=(j*width+i)*4,px=mid+sin[i]*r*scale;
    const p=cos[i]>=0||((name==='arm'||name==='leg')&&(cfg.cape||cfg.wing)&&y<395)?front:rear;
    let sample=p===front?x+px:back-px;
    // Tail artwork occupies the far leg in the back view. Reuse the
    // unobscured half of the same trousers below the independent tail root.
    if(cfg.tail&&name==='leg'&&p===rear&&y<449)sample=back+Math.max(cfg.id==='axio'&&y<374?20:3,Math.abs(px));
    if(cfg.id==='axio'&&name==='leg'&&p===front&&y>344&&y<423)sample=x-Math.max(8,Math.abs(px));
    let a=offset(p,sample,y);
    const src=p.pixels;
    if(cfg.id==='madona'&&name==='body'&&cos[i]<0&&y>119&&y<188){
     a=offset(p,back-px*.52,y);
    }
    if(src[a+3]<98){
     // A hidden texel must never punch through the opposite limb.
     const centre=offset(p,cfg.tail&&name==='leg'?Math.sign(sample)*Math.abs(mid):p===front?x+mid:back-mid,y);
     for(let d=0;d<8&&src[a+3]<98&&a!==centre;d++)a+=Math.sign(centre-a)*Math.min(Math.abs(centre-a),8);
    }
    let w=blend[i];
    if(name==='leg')w*=smooth((y-cfg.arms.at(-3)-4)/16);
    if(name==='arm'&&cfg.wing&&cfg.id!=='madona'&&y<190)w=Math.max(w,smooth((.15-cos[i])/.36));
    // End the flank projection at the temple, before the drawn lens starts.
    if(name==='head'&&cfg.id==='axio'){
     const lateral=sz+cos[i]*sr*.92;
     w*=smooth((y-88)/6)*(1-smooth((lateral-39)/8));
    }
    let b=w?offset(side,sz+cos[i]*sr*.92,sy):0;
    if(cfg.id==='madona'&&name==='arm'&&y<193){
     const centre=y<149?20:21;
     b=offset(side,centre+cos[i]*5.4,Math.max(130,y));w=1;
    }
    if(side.pixels[b+3]<100)w=0;

    if(src[a+3]<98&&w>0)w=1;
    // Guard the two occlusion bands independently of the blending curve.
    if(w>0&&name==='leg'&&sy<=cfg.arms.at(-3))faults.add('Sobreposição entre mãos e coxas. Revise o perfil e o molde.');
    if(w>0&&name==='head'&&cfg.id==='axio'&&Math.abs(y-108)<17&&sz+cos[i]*sr*.92>49)
     faults.add('Área dos olhos repetida na lateral. Confira a posição do rosto no perfil.');
    if(!w&&src[a+3]<98){out[k+3]=0;continue;}
    for(let c=0;c<3;c++)out[k+c]=src[a+c]+(side.pixels[b+c]-src[a+c])*w;
    out[k+3]=255;
   }
   // Fill narrow gaps around seams only. Long cutouts such as fingers stay open.
   for(let i=0;i<width;){
    const s=i;while(i<width&&!out[(j*width+i)*4+3])i++;
    if(i>s&&i-s<width*.11&&i<width&&s>0){
     for(let n=s;n<i;n++){
      const from=(j*width+(n-s<(i-s)*.5?s-1:i))*4;
      out.copyWithin((j*width+n)*4,from,from+4);
     }
    }
    i++;
   }
  }
  ctx.putImageData(result,0,0,0,lo,width,hi-lo);map.needsUpdate=true;
 }
 update();
 return {map,update,faults};
}
