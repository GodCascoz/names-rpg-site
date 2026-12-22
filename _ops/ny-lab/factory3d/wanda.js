import * as T from 'three';
import {projectInfo} from './contract.js';
import {dynamics} from './secondary.js';
import {canvas} from './volume.js';

// Pixel stations are calibrated against this character's turnaround, in a
// 1000-unit body coordinate system. Front is +Z and soles are at Y=0.
export function buildWanda(sheet,settings){
 const height=settings.scale/100,d=settings.depth/100,u=height/1000;
 const root=new T.Group(),bones=[],anchors=[],groups={},patches=new Map();
 root.name='Wanda';root.userData=projectInfo('Wanda',height,'assisted-multiview');
 const v=(x,y,z)=>new T.Vector3(x,1000-y,z*d).multiplyScalar(u);
 function bone(name,parent,x,y,z=0){
  const b=new T.Bone();b.name=name;
  const p=v(x,y,z);b.position.copy(p);
  if(parent!=null)b.position.sub(anchors[parent]);
  (parent==null?root:bones[parent]).add(b);anchors.push(p);return bones.push(b)-1;
 }
 const hip=bone('Pelvis',null,0,435),spine=bone('Coluna',hip,0,363),head=bone('Cabeca',spine,0,165);
 const locks=[],train=[];
 for(const [i,y] of [101,176,246].entries())locks.push(bone('Cacho_'+i,i?locks[i-1]:head,0,y,-56));
 for(const [i,y] of [389,528,681,807].entries())train.push(bone('Manto_'+i,i?train[i-1]:hip,0,y,-56));
 const limb={};
 for(const k of [-1,1]){
  const s=k<0?'D':'E';
  const a=bone('Braco_'+s,spine,k*84,209);
  const e=bone('Cotovelo_'+s,a,k*109,339,-2);
  const h=bone('Mao_'+s,e,k*142,459,11);
  const t=bone('Coxa_'+s,hip,k*43,457);
  const l=bone('Joelho_'+s,t,k*40,680,7);
  const f=bone('Tornozelo_'+s,l,k*34,932,0);
  limb[k]={s,a,e,h,t,l,f};
 }
 root.updateMatrixWorld(true);const skeleton=new T.Skeleton(bones);
 function mat(name,color,cv,metal=0){
  const map=cv?new T.CanvasTexture(cv):null;
  if(map){map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;if(cv.width>=512)map.userData.mimeType='image/jpeg'}
  return new T.MeshStandardMaterial({name,map,color,side:T.DoubleSide,roughness:.62,metalness:metal});
 }
 const curls=mat('Ondas',0xe2c5c8,sheet);
 const atlas=mat('Traje_da_prancha',0xffffff,sheet),gold=mat('Ouro',0xf8b550,null,.35),
  skin=mat('Pele',0xffbf93),scarlet=mat('Escarlate',0xf72535),dark=mat('Veludo',0x280e26),
  ruby=mat('Rubi',0xf21432,null,.19),shine=mat('Reflexo',0xffc397);
 function add(label,name,g,m,weights,fit){
  const ids=[],amounts=[];
  for(let i=0;i<g.attributes.position.count;i++){
   const [a,b=a,w=0]=typeof weights==='number'?[weights]:weights[i];
   ids.push(w>=1?0:a,w<=0?0:b,0,0);amounts.push(1-w,w,0,0);
  }
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(amounts,4));
  if(!m.map)g.deleteAttribute('uv');
  const mesh=new T.SkinnedMesh(g,m);mesh.name=name;mesh.frustumCulled=false;
  mesh.userData.component=label;root.add(mesh);mesh.bind(skeleton);(groups[label]??=[]).push(mesh);
  if(fit)patches.set(mesh,new Float32Array(fit));
  return mesh;
 }
 function grid(label,name,rows,n,point,uv,weight,m=atlas,closed=true,fit=false){
  const p=[],tex=[],w=[],idx=[],pattern=[];
  for(let i=0;i<rows.length;i++)for(let j=0;j<=n;j++){
   const t=j/n,a=(t*2-1)*Math.PI,s=Math.sin(a),c=Math.cos(a),r=rows[i];
   const pos=point(r,s,c,i,t);p.push(...pos.toArray());
   const coords=uv(r,s,c,i,t);
   tex.push(coords[0],1-coords[1]);w.push(weight(r,i,t));
   if(fit)pattern.push(.5+.48*s,1-(r[0]-rows[0][0])/(rows.at(-1)[0]-rows[0][0]));
   if(i&&j){const b=i*(n+1)+j;idx.push(b-n-2,b-1,b-n-1,b-1,b,b-n-1)}
  }
  if(closed){
   const end=(rows.length-1)*(n+1);
   for(let i=1;i<n-1;i++)idx.push(0,i,i+1,end,end+i+1,end+i);
  }
  const g=new T.BufferGeometry();g.setIndex(idx);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.computeVertexNormals();
  if(closed){
   const normal=g.attributes.normal;
   for(let i=1;i<rows.length-1;i++){
    const l=i*(n+1),r=l+n;
    const a=new T.Vector3().fromBufferAttribute(normal,l).add(new T.Vector3().fromBufferAttribute(normal,r)).normalize();
    for(const j of [l,r])normal.setXYZ(j,a.x,a.y,a.z);
   }
  }
  return add(label,name,g,m,w,fit?pattern:null);
 }
 const station=([y,x,rx,rz,z=0],s,c)=>v(x+rx*s,y,z+rz*c);
 const pin=b=>()=>[b];
 const joint=(a,b,mid,span)=>([y])=>[a,b,T.MathUtils.smoothstep(y,mid-span,mid+span)];
 const uv=(x,y)=>[x/1348,y/2048];
 const blank=()=>[0,0];
 const band=(label,name,rows,n,project,weights,m=atlas,fit=false)=>grid(label,name,rows,n,station,project,weights,m,true,fit);
 const gem=(label,name,x,y,z,rx,ry,rz,material,b)=>{
  const g=new T.SphereGeometry(1,12,8);g.scale(rx*u,ry*u,rz*d*u);g.translate(...v(x,y,z).toArray());
  return add(label,name,g,material,b);
 };
 // Keep hair and neck out of the face UV. The face silhouette, cheeks,
 // jaw, nose bridge and lips have physical depth independent of the hair.
 band('Rosto','Pescoco',[[115,0,24,21],[160,0,22,22],[186,0,27,25]],20,blank,joint(head,spine,164,16),skin);
 const faceRows=[[37,0,9,15],[44,0,30,32],[57,0,43,43],[79,0,47,48],
 [94,0,46,48],[101,0,45,47],[109,0,45,48],[118,0,43,46],[124,0,41,46],
 [130,0,40,45],[137,0,37,43],[145,0,31,39,3],[152,0,21,32,9],[158,0,10,20,16],[159,0,5,8,21]];
 grid('Rosto','Face',faceRows,48,(r,s,c)=>{
  const [y,x,rx,rz,cz=0]=r;
  const nose=Math.exp(-((s*8)**2))*Math.exp(-(((y-121)/13)**2))*10;
  return v(rx*s,y,cz+rz*c+(c>0?nose:0));
 },([y,x,rx],s,c)=>uv(381+s*Math.min(73,rx*1.68),T.MathUtils.clamp(412+(y-103)*2,383,522)),pin(head));
 // Unfold the suit around the circumference. The shoulder blade area
 // hidden by the hair is continued in velvet instead of duplicating the front.
 const suit=canvas(512,512),cx=suit.getContext('2d');
 const source=sheet.getContext('2d').getImageData(950,1400,160,260).data;
 const tex=cx.createImageData(512,512);
 for(let j=0;j<512;j++)for(let i=0;i<512;i++){
  const y=161+344*j/511,theta=(2*i/511-1)*Math.PI,side=Math.sin(theta);
  const half=y<183?16:y<300?46:y<391?37:44;
  const x=82+Math.round(half*side);
  const idx=4*(x+160*Math.round(y*.671-95));
  const f=T.MathUtils.smoothstep(Math.cos(theta),-.18,.34);
  const rim=12*Math.cos(8*theta),dark=[39+rim,6,29+rim];
  const hl=T.MathUtils.smoothstep(y,265,306);
  for(let q=0;q<3;q++){
   const back=T.MathUtils.lerp([107,61,130][q],dark[q],hl);
   tex.data[(j*512+i)*4+q]=T.MathUtils.lerp(back,source[idx+q],f);
  }
  tex.data[(j*512+i)*4+3]=255;
 }
 cx.putImageData(tex,0,0);
 const bodice=mat('Corpete_calibrado',0xffffff,suit);
 band('Traje','Corpete',[[161,0,24,23],[177,0,28,26],[186,0,60,32],[201,0,87,40],
 [221,0,88,49],[241,0,83,54,3],[256,0,81,58,4],[271,0,78,56,3],[290,0,72,49],
 [310,0,66,42],[338,0,58,37],[362,0,53,35],[380,0,57,38],[399,0,69,44],
 [425,0,82,51,-3],[452,0,83,52,-3],[476,0,74,47],[493,0,51,33],[505,0,18,19]],
 48,([y],s,c,i,t)=>[t,(y-161)/344],
 joint(spine,hip,385,54),bodice,true);
 // The brooch sits on the collar and has its own anchors and relief.
 gem('Amuleto','Aro',0,222,52,20,20,6,gold,spine);
 gem('Amuleto','Engaste',0,222,58,15,15,5,dark,spine);
 gem('Amuleto','Joia',0,222,62,11,11,7,ruby,spine);
 gem('Amuleto','Brilho',-4,218,69,3,3,1,shine,spine);
 for(const k of [-1,1]){
  const {s,a,e,h,t,l,f}=limb[k];
  const side=rows=>rows.map(([y,x,...rest])=>[y,k*x,...rest]);
  const arm=side([[185,78,7,14],[192,84,18,25],[205,88,24,31],[222,91,26,32],[239,94,23,29],
    [257,96,19,24],[288,100,20,23],[322,106,16,19],[339,109,16,18,-2],[356,114,19,21],
    [377,120,19,20,3],[406,129,15,16,6],[441,139,12,13,10],[460,142,11,12,11]]);
  // The isolated sleeve on the sheet excludes both hair and torso.
  band('Mangas','Manga_'+s,arm,20,([y,x,rx],q)=>uv(634+Math.max(0,y-351)*.232+q*rx*.44,1438+(y-185)*.726),
    joint(a,e,339,24),atlas,true);
  const thigh=side([[402,44,22,31],[424,43,37,44,-1],[449,43,43,51,-3],[472,44,44,52,-2],
   [505,46,42,49],[535,47,40,45],[585,44,35,39,2],[632,41,28,30,4],
   [665,40,24,26,6],[680,40,25,28,7],[703,40,24,26,6],[717,40,24,25,4]]);
  band('Calça','Coxa_Traje_'+s,thigh,24,([y,x,rx],q)=>uv(1032+k*T.MathUtils.clamp(32-(y-541)*.042,24,32)+q*rx*.55,1305+y*.668),
   joint(t,l,680,28),atlas,true);
  const boot=side([[670,40,25,26,7],[681,40,26,29,7],[704,40,26,28,5],[735,40,29,31],
   [770,39,29,33,-5],[815,37,24,27,-6],[864,35,18,20,-3],[913,34,15,17,-1],
   [936,34,16,19],[951,35,18,30,9],[967,38,21,42,21],[984,40,22,47,24],[997,40,21,45,24],[1000,40,20,44,24]]);
  band('Botas','Bota_'+s,boot,22,([y,x,rx],q)=>uv(1032+k*T.MathUtils.clamp(26-(y-700)*.05,16,26)+q*Math.min(9,rx*.36),Math.min(1962,1305+y*.669)),
    joint(l,f,932,19),atlas,true);
  // Anatomical palms and separate tapered fingers.
  band('Luvas','Palma_'+s,side([[453,141,10,11,11],[470,145,14,9,12],[486,146,16,9,13],[495,147,14,7,12]]),
   16,([y],q)=>uv(k<0?492+q*30:628+q*31,904-(y-453)*2.35),pin(h));
  for(let i=0;i<5;i++){
   const x=137+i*7,dy=[0,6,3,-4][i]||0;
   const finger=i===4?[[469,135,6,6,14],[484,126,5,5,18],[499,120,2.6,3,17]]:
    [[489,x,4.5,5,12],[506,x+(i-1)*2,3.8,4,12],[523+dy,x+(i-1)*3,2.4,3,7]];
   band('Luvas','Dedo_'+s+i,side(finger),8,blank,pin(h),scarlet);
  }
  gem('Brincos','Brinco_'+s,k*46,127,7,4,9,4,gold,head);
 }
 // Thick curls. Vary the axis and taper so the volume reads in profile too.
 const hairUV=([y],s,c,i,t)=>uv(314+37*s,1416+Math.sin(i*.78)*22);
 band('Cabelo','Coroa_capilar',[[27,0,9,10,-13],[32,0,32,34,-12],[45,0,49,49,-12],
 [60,0,59,56,-14],[75,0,61,52,-19],[98,0,59,43,-28],[133,0,55,39,-36],[165,0,47,23,-44]],28,hairUV,pin(head),curls);
 const hairWeight=([y])=>y<125?[head,locks[0],T.MathUtils.smoothstep(y,65,125)]:
  y<206?[locks[0],locks[1],T.MathUtils.smoothstep(y,126,206)]:
  [locks[1],locks[2],T.MathUtils.smoothstep(y,206,284)];
 function curl(id,path,n=10){
  grid('Cabelo','Mecha_'+id,path,n,station,
   ([y],s,c,i,t)=>uv(271+(id%5)*17+17*s,1410+Math.sin(.67*i+id)*20+Math.cos(.42*i)*16),
   hairWeight,curls);
 }
 for(let i=0;i<13;i++){
  const a=(i-6)*.25,side=Math.sin(a),z=Math.cos(a),len=348-Math.abs(side)*86+Math.cos(i*2.7)*22;
  const path=[];
  for(let j=0;j<=18;j++){
   const t=j/18,y=44+(len-44)*t;
   const r=(22+5*Math.sin(j*1.4+i))*Math.min(1,.22+6*t,.04+5*(1-t));
   const width=43+52*Math.sin(t*2.3),back=35+75*Math.sin(t*1.9);
   path.push([y,side*width+7*Math.sin(j*1.16+i),r,r*1.21,-17-back*z-28*t*t-(61+68*Math.max(0,1-d))*Math.abs(side)**5*T.MathUtils.smoothstep(y,85,182)+13*Math.cos(j*1.16+i)]);
  }
  curl(i,path);
 }
 // Shorter inner layer follows the nape, under the free curls.
 for(let i=0;i<5;i++){
  const x=(i-2)*19;
  curl(20+i,Array.from({length:13},(_,j)=>{
   const t=j/12,r=19*Math.min(1,6*(1-t)+.07);
   return [80+205*t,x+7*Math.sin(1.4*j+i),r,r*1.1,-53-40*Math.min(1,t*2)-13*t+9*Math.cos(1.46*j+i)];
  }),8);
 }
 for(const k of [-1,1]){
  curl(14+k,[[37,13*k,14,13,16],[44,22*k,23,16,27],[56,36*k,21,16,29],[69,43*k,18,14,31],
   [80,53*k,17,17,27],[96,60*k,17,17,19],[112,57*k,12,12,12],[124,61*k,13,13,9],
   [135,72*k,12,12,13],[142,75*k,10,10,13],[150,73*k,6,7,8],[156,78*k,1,2,1]],12);
  curl(17+k,[[61,54*k,12,15,4],[84,66*k,16,16,2],[103,69*k,16,18,-2],
   [118,76*k,15,17,-8],[135,80*k,16,16,-16],[149,85*k,14,14,-24],[158,84*k,10,12,-36],[165,75*k,3,6,-47]]);
  // Faceted luminous diadem. Anchor all surfaces to the skull.
  const crest=[[0,49,1,16],[24,46,4,38],[47,39,10,51],[59,27,10,55],[74,12,7,56],[87,0,2,54]];
  band('Tiara','Diadema_'+k,crest.map(([y,x,w,z])=>[y,k*x,w,5,z]),12,blank,pin(head),ruby);
  const ridge=crest.map(([y,x,w,z])=>v(k*x,y,z+5));
  const ridgeGeo=new T.TubeGeometry(new T.CatmullRomCurve3(ridge),16,1.4*u,6);
  add('Tiara','Filete_'+k,ridgeGeo,shine,head);
 }
 // Weighted open mantle with independent rear and side folds. Its rest
 // envelope extends behind the hips and outside both thighs.
 const cv=canvas(512,512),c=cv.getContext('2d');
 const gradient=c.createLinearGradient(0,0,0,512);
 gradient.addColorStop(0,'#ae1237');gradient.addColorStop(.7,'#de2036');gradient.addColorStop(1,'#ff4834');
 c.fillStyle=gradient;c.fillRect(0,0,512,512);
 for(let i=0;i<11;i++){
  const x=i*51;
  c.fillStyle=i%2?'#570d3966':'#ff8b533c';
  c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x-50,195,x+31,250,x-19,512);c.lineTo(x+36,512);
  c.bezierCurveTo(x+46,261,x-32,106,x,0);c.fill();
 }
 for(const [x,y,rotation,length] of [[0,0,0,512],[512,512,Math.PI,512],[0,512,-Math.PI/2,512]]){
  c.save();c.translate(x,y);c.rotate(rotation);
  // Strips run down the two sides and across the hem.
  c.fillStyle='#541528';c.fillRect(0,0,24,length);c.fillStyle='#f4b96c';c.fillRect(2,0,20,length);
  c.strokeStyle='#99582e';c.lineWidth=1.4;
  for(let q=0;q<length;q+=16){
   c.beginPath();c.ellipse(12,q,5,9,.58,0,Math.PI*2);c.stroke();
   c.fillStyle='#ffe3a1';c.fillRect(10,q,3,3);
  }
  c.restore();
 }
 const mantle=mat('Seda_bordada',0xffffff,cv);mantle.roughness=.57;
 const rows=Array.from({length:23},(_,i)=>[i/22]);
 grid('Manto','Cauda_do_traje',rows,64,([t],s,cs,i,w)=>{
  const theta=(w-.5)*Math.PI*(.89+.15*Math.min(1,t*4)+.065*Math.sin(5*t)),fold=Math.cos(12*theta+t*2.8);
  const r=60+42*Math.min(1,t*13)+137*t**1.6+fold*(2+t*t*23)+t*t*17*Math.sin(4*theta+2.7*t);
  const y=383+t*(514+Math.cos(theta*6)*29+22*Math.cos(theta)+20*Math.sin(theta*3))+t*t*fold*11;
  const dz=-12-112*t-28*t*t-Math.cos(theta)*(28+42*Math.min(1,t*13)+74*t)+fold*(3+t*13);
  return v(Math.sin(theta)*r,y,dz);
 },([t],s,c,i,w)=>[w,t],([t])=>{
  const f=Math.min(3,t*3.86),k=Math.floor(f);
  return [train[k],train[Math.min(3,k+1)],f-k];
 },mantle,false,true);
 // The cloth panel uses its own unfolded UVs for reference transfers.
 grid('Traje','Cinto',[[374,56,39],[383,61,42],[395,72,48],[401,74,49]],32,
  ([y,x,z],s,c)=>v((x+8*s*s)*s,y+19*c*c-7*s*s,z*c),blank,pin(hip),ruby);
 const cape=groups.Manto[0];patches.set(cape,cape.geometry.attributes.uv.array.slice());
 root.updateMatrixWorld(true);
 return {root,groups,bones,clip:dynamics(settings.physics),patches};
}
