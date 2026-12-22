import * as T from 'three';

// Local material domains. The UV coordinates of a removable piece must never
// be guessed by intersecting the complete silhouette from another direction.
function texture(name,w,h,paint){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 paint(cv.getContext('2d'));
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshStandardMaterial({name,map,roughness:.69,side:T.DoubleSide});
}
export function bareHead(rgba){
 // Front and rear share the same clean skin near the meridian. Keep only
 // the eye interiors, the nostrils and the mouth from the frontal reference.
 return texture('Pele_sem_armacao',512,256,ctx=>{
  const data=ctx.createImageData(512,256),p=data.data;
  const sample=(x,y)=>4*(Math.round(y)*1536+Math.round(x));
  const fall=(r,a,b)=>1-T.MathUtils.smoothstep(r,a,b);
  for(let j=0;j<256;j++)for(let i=0;i<512;i++){
   const x=i%256-128,y=j+164;
   const base=sample(590+x*.72,291+(y-292)*.79);
   const eye=fall(Math.hypot(x+(x<0?50:-52),y-292),19,24);
   const nose=fall(Math.hypot(x/19,(y-312)/11),.68,1);
   const mouth=fall(Math.abs(y-(332-3*Math.cos(x*.075))),4,8)*fall(Math.abs(x),59,67);
   const detail=i<256?Math.max(eye,nose,mouth):0;
   const feature=sample(200+x,y),k=(i+j*512)*4;
   for(let c=0;c<3;c++)p[k+c]=T.MathUtils.lerp(rgba[base+c],rgba[feature+c],detail);
   p[k+3]=255;
  }
  ctx.putImageData(data,0,0);
 });
}
export function bootSurface(){
 // A continuous half-wrap from toe to heel. Soles and armour follow the
 // actual foot cross sections even when the depth parameter changes.
 return texture('Botas_couro_e_placas',256,512,c=>{
  c.scale(2,4);c.translate(0,-757);
  const ink='#231f25',white='#f0e6dd',edge='#968e8e';
  function panel(fill,pts,width=1){
   c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);
   c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=ink;c.lineWidth=width;c.stroke();
  }
  function band(y,end,color){panel(color,[[-1,y],[129,y],[129,end],[-1,end]],.8)}
  band(755,890,'#464049');
  band(758,765,'#29252c');band(766,769,'#685e63');
  panel(white,[[-1,769],[31,769],[26,803],[21,817],[-1,820]]);
  panel('#d1c7bf',[[101,770],[129,770],[129,822],[107,820],[99,791]]);
  panel('#81787b',[[43,771],[47,771],[44,815],[40,815]],.65);
  panel('#bbb2b0',[[29,770],[33,770],[27,803],[24,817],[21,817]],.65);
  band(818,824,ink);
  panel(white,[[-1,821],[27,818],[50,821],[79,826],[111,819],[129,819],[129,875],[-1,875]]);
  panel('#514951',[[14,832],[30,829],[62,856],[74,873],[58,874],[41,859]]);
  panel('#443d44',[[90,836],[101,844],[111,856],[129,856],[129,873],[100,873]]);
  panel('#34303a',[[-1,844],[11,844],[30,853],[45,873],[36,873],[22,860],[9,852],[-1,852]]);
  panel('#fff4e5',[[-1,853],[8,853],[22,861],[34,873],[-1,872]],.75);
  for(const [x,y,r] of [[62,833,8],[62,833,5],[62,833,1.8]]){
   c.beginPath();c.ellipse(x,y,r*1.6,r,0,0,Math.PI*2);
   c.fillStyle=r===5?edge:ink;c.fill();c.strokeStyle=ink;c.stroke();
  }
  band(870,874,'#aba2a0');band(874,883,'#433e45');band(883,886,ink);
  for(let i=3;i<128;i+=6)bandMark(i);
  function bandMark(x){panel(ink,[[x,880],[x+2,880],[x+1,884],[x-1,884]],.25)}
  for(let i=0;i<19;i++){
   const x=6+(i*9)%20,y=782+(i*11)%32;
   c.fillStyle='#58454642';c.fillRect(x,y,3,.35);
  }
 });
}

// A single draw per hand. Each digit curves into the palm and has its own
// taper. No samples come from the trousers, belt, sleeve or tail.
export function handGeometry(sign,v,depth){
 const pts=[],indices=[],colors=[];
 const skin=new T.Color('#f5b4ac'),shadow=new T.Color('#99535a');
 function tube(rows,n){
  const start=pts.length;
  rows.forEach(([x,y,z,rx,rz],i)=>{
   for(let j=0;j<n;j++){
    const ang=j*2*Math.PI/n,cs=Math.cos(ang),sn=Math.sin(ang);
    pts.push(v(sign*x+rx*sn,y,(z+rz*cs)*depth));
    const ao=(j===0||j===n/2)?.16:0;
    const shade=rows.length>5?.08:(i===1?.42:.12);
    colors.push(...skin.clone().lerp(shadow,shade+ao).toArray());
    if(i){
     const a=start+(i-1)*n+j,b=start+(i-1)*n+(j+1)%n;
     indices.push(a,a+n,b,b,a+n,b+n);
    }
   }
  });
  const end=pts.length-n;
  for(let j=1;j<n-1;j++)indices.push(start,start+j,start+j+1,end,end+j+1,end+j);
 }
 tube([[124,594,3,10,12],[125,601,4,12,14],[126,612,5,15,17],[126,622,6,15,17],[126,631,6,13,15],[125,636,6,9,12]],16);
 for(let i=0;i<4;i++){
  const z=18-i*8.2,x=127+Math.sin(i*Math.PI/3)*3,end=[662,666,663,656][i];
  tube([[x,625,z,6,4.7],[x+2,637,z,5.6,4],[x,649,z-1,5,3.9],[x-6,end-3,z-2,4.7,3.6],[x-7,end,z-2,2.6,2]],10);
 }
 tube([[118,610,14,7,7],[115,620,18,7,6],[111,629,20,6,5.6],[112,641,18,5.3,4.7],[114,644,17,2,2]],10);
 const g=new T.BufferGeometry().setFromPoints(pts);g.setIndex(indices);
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 return g;
}

// Bake a trouser panel using only the unoccluded fabric samples. The tail
// obscures the original rear panel, so its hidden cloth is an approximation.
export function trousers(pixels){
 return texture('Calca_HQ',512,256,c=>{
  const data=c.createImageData(512,256);
  for(let j=0;j<256;j++)for(let i=0;i<512;i++){
   const y=Math.min(754,Math.max(576,j+548));
   const t=(i%256-128)/112,dx=Math.min(1,Math.abs(t));
   const z=i<256?1:-1;
   const cx=T.MathUtils.clamp(43+(y-615)*.078,43,54);
   const sourceX=200+cx+T.MathUtils.clamp(t,-1,1)*(y<680?22:26);
   const back=T.MathUtils.clamp(.5+.5*Math.sin((y-650)*.12),0,1);
   const fabricX=246+15*t, fabricY=639+Math.abs(((y-572)%76)-38)+back*3;
   const sample=(a,b)=>4*(1536*Math.round(b)+Math.round(a));
   const panel=sample(sourceX,y),cloth=sample(fabricX,fabricY);
   const mix=z<0?1:T.MathUtils.smoothstep(dx,.82,1);
   const fold=z<0?1-.09*Math.pow(back,8):1;
   const k=(i+j*512)*4;
   for(let ch=0;ch<3;ch++)data.data[k+ch]=T.MathUtils.lerp(pixels[panel+ch],pixels[cloth+ch],mix)*fold;
   data.data[k+3]=255;
  }
  c.putImageData(data,0,0);
 });
}
