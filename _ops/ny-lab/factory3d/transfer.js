import * as T from 'three';
import {canvas,decode} from './volume.js';

const $=id=>document.getElementById(id);
const choices=[['Uniforme','Braços','Pernas','Botas'],['Traje','Mangas','Calça','Botas','Manto']];
const names=['Tronco','Mangas','Calça','Botas','Manto'];
const calibration=[[999,1434,65,199],[623,1443,22,118],[981,1598,36,150],[1043,1769,18,188],[312,1610,64,223]];

export function transfer(model,images){
 const cache=[];
 for(const [mesh,fit] of model.patches||[]){
  const card=images[mesh.userData.component];
  if(!card)continue;
  const pos=mesh.geometry.attributes.uv;
  let layer=cache.find(x=>x.card===card)?.layer;
  if(!layer){
   const map=new T.CanvasTexture(card);map.colorSpace=T.SRGBColorSpace;
   map.userData.mimeType='image/jpeg';map.anisotropy=4;
   layer=new T.MeshStandardMaterial({name:'Prancha_'+mesh.userData.component,map,roughness:.72,side:T.DoubleSide});
  }
  cache.push({mesh,card,layer,base:mesh.material,attributes:pos.array.slice()});
  pos.array.set(fit);pos.needsUpdate=true;mesh.material=layer;
 }
 return ()=>{
  for(const {mesh,attributes,base} of cache){
   mesh.material=base;mesh.geometry.attributes.uv.array.set(attributes);mesh.geometry.attributes.uv.needsUpdate=true;
  }
  for(const m of new Set(cache.map(x=>x.layer))){m.map.dispose();m.dispose()}
 };
}
export function sheetEditor({get,change,reference,notice}){
 const el=$('imageClothes');
 el.innerHTML=`<details id="clothTool"><summary>Vestir por imagem</summary>
 <p class="note">Abra uma prancha e arraste sobre o tecido da peça. Evite fundo, pele e contornos de outros elementos. A estampa envolve os dois lados.</p>
 <div class="row"><button id="chooseArt">Carregar imagem</button><button id="example">Prancha</button></div>
 <input type="file" id="artInput" accept="image/png,image/webp,image/jpeg" hidden>
 <select aria-label="Peça de destino" id="piece"></select>
 <canvas hidden id="crop" width="500" height="500" aria-label="Recorte uma região da roupa"></canvas>
 <div id="cropBox" hidden></div>
 <button class="wide gold" id="dress" disabled>Aplicar à peça</button>
 <div class="row" id="clearButtons"><button id="strip">Retirar estampa</button><button id="stripAll">Limpar todas</button></div>
 <p class="note" id="used"></p>
 </details>`;
 let src,rect,start,who=0;
 const cv=$('crop'),ctx=cv.getContext('2d');
 const group=()=>choices[who][+$('piece').value];
 const fields=['X','Y','Largura','Altura'].map((label,i)=>{
  const tag=document.createElement('label'),input=document.createElement('input');
  input.type='number';input.min=i<2?0:4;tag.textContent=label;tag.append(input);$('cropBox').append(tag);
  input.onchange=()=>{rect[i]=Math.round(+input.value);paint()};
  return input;
 });
 function paint(){
  cv.hidden=$('cropBox').hidden=!src;
  $('dress').disabled=!src;
  if(!src)return;
  const w=src.width,h=src.height;
  rect[0]=T.MathUtils.clamp(rect[0],0,w-4);rect[1]=T.MathUtils.clamp(rect[1],0,h-4);
  rect[2]=T.MathUtils.clamp(rect[2],4,w-rect[0]);rect[3]=T.MathUtils.clamp(rect[3],4,h-rect[1]);
  fields.forEach((x,i)=>x.value=rect[i]);
  cv.width=Math.round(600*w/Math.max(w,h));cv.height=Math.round(600*h/Math.max(w,h));
  ctx.drawImage(src,0,0,cv.width,cv.height);
  const [x,y,a,b]=rect.map((n,i)=>i%2?n*cv.height/h:n*cv.width/w);
  ctx.fillStyle='#09081882';ctx.fillRect(0,0,cv.width,cv.height);
  ctx.drawImage(src,...rect,x,y,a,b);
  ctx.lineWidth=3;ctx.strokeStyle='#ffd485';ctx.strokeRect(x,y,a,b);
 }
 function pick(){
  if(!src)return;
  rect=src===reference()?calibration[+$('piece').value].slice():[0,0,src.width,src.height];
  paint();
 }
 const coord=e=>{
  const b=cv.getBoundingClientRect();
  return [Math.round((e.clientX-b.left)/b.width*src.width),Math.round((e.clientY-b.top)/b.height*src.height)];
 };
 cv.onpointerdown=e=>{start=coord(e);cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=e=>{
  if(!start)return;
  const [x,y]=coord(e),[a,b]=start;
  rect=[Math.min(x,a),Math.min(y,b),Math.abs(x-a),Math.abs(y-b)];paint();
 };
 cv.onlostpointercapture=()=>start=null;
 $('artInput').onchange=async()=>{
  const file=$('artInput').files[0];$('artInput').value='';if(!file)return;
  try{src=await decode(file);pick()}catch(e){notice(e.message)}
 };
 $('example').onclick=()=>{src=reference();pick()};
 $('chooseArt').onclick=()=>$('artInput').click();
 $('piece').onchange=()=>{pick();sync()};
 $('dress').onclick=()=>{
  if(!src)return;
  const [, ,w,h]=rect,k=Math.min(1,512/Math.max(w,h));
  const cut=canvas(Math.max(2,Math.round(k*w)),Math.max(2,Math.round(k*h))),c=cut.getContext('2d');
  c.fillStyle='#291a30';c.fillRect(0,0,cut.width,cut.height);c.drawImage(src,...rect,0,0,cut.width,cut.height);
  change({...get(),[group()]:cut});sync();
 };
 $('strip').onclick=()=>{const next={...get()};delete next[group()];change(next);sync()};
 $('stripAll').onclick=()=>{change({});sync()};
 function sync(){
  const keys=Object.keys(get()||{});
  $('strip').disabled=!keys.includes(group());$('stripAll').disabled=!keys.length;
  $('used').textContent=keys.length?'Estampas em '+keys.join(', ')+'. Use Salvar local para conservar os recortes.':'Os recortes não alteram a anatomia. A peça usa a textura escolhida até você retirá-la.';
 }
 return {sync,mount(active,w){
  el.hidden=!active;if(!active)return;
  who=Number(w);$('piece').replaceChildren();
  choices[who].forEach((_,i)=>$('piece').add(new Option(names[i],i)));
  $('example').hidden=!reference();if(!src)src=reference();
  pick();sync();
 }};
}
