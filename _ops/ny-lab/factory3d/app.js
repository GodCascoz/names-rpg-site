import {dressing} from './dressing.js';
import {suit,readSuit} from './wardrobe.js';
import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {reconstruct} from './axio.js';
import {volume,canvas,decode} from './volume.js';
import {axio,compass,angle,azimuthIndex,toGame} from './contract.js';

const $=id=>document.getElementById(id);
const pressed=(id,value)=>$(id).setAttribute('aria-pressed',String(value));
let timer;
function notice(msg){
 $('alert').textContent=msg;clearTimeout(timer);
 timer=setTimeout(()=>$('alert').textContent='',4200);
}
const safe=fn=>async(...a)=>{try{await fn(...a)}catch(e){console.error(e);notice(e.message)}};
const view=$('view'),scene=new T.Scene(),display=new T.Group();
const camera=new T.OrthographicCamera(-1,1,1,-1,.01,40);
let renderer;
try{renderer=new T.WebGLRenderer({alpha:true,antialias:true})}
catch(e){$('state').textContent='WebGL 2 indisponível';$('alert').textContent='Ative a aceleração gráfica ou use um navegador com WebGL 2.';throw e}
view.append(renderer.domElement);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
scene.add(display,new T.HemisphereLight(0xfff8f5,0xc3d3f1,1.75));
for(const [color,power,x,y,z] of [[0xfff4e6,1.85,-3,5,4],[0xaddcff,2.5,2,3,-3],[0xf4f7ff,.54,3,1,4]]){
 const d=new T.DirectionalLight(color,power);d.position.set(x,y,z);scene.add(d);
}
const floor=new T.Group();scene.add(floor);
for(const [r,t,c,o] of [[.32,.003,0xf9d291,.78],[.34,.0018,0xb4d5f0,.35],[.43,.0015,0x98ceee,.4],[.49,.0015,0x98ceee,.2],[0,.32,0x050b19,.3]]){
 const ring=new T.Mesh(new T.RingGeometry(r,r+t,128),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false}));
 ring.rotation.x=-Math.PI/2;floor.add(ring);
}
let model,mixer,board,refs=[],isPilot=false,playing=false,wire=false,compare=false,dirty=true,locked=false;
let zoom=1,yaw=0,elevation=8,drag,previous=0;
const defaults=()=>({depth:100,scale:120,tol:38,hidden:[],look:suit()});
let settings=defaults(),history=[];
function resize(){
 const w=Math.max(view.clientWidth,1),h=Math.max(view.clientHeight,1),aspect=w/h;
 const center=settings.scale/200,a=T.MathUtils.degToRad(elevation);
 const half=center*Math.max(1.3,.81/aspect)/zoom;
 camera.position.set(0,center+6*Math.sin(a),6*Math.cos(a));
 camera.lookAt(0,center,0);
 Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half});
 camera.updateProjectionMatrix();floor.scale.setScalar(settings.scale/120);
 renderer.setSize(w,h);dirty=true;
}
new ResizeObserver(resize).observe(view);
function turn(radians){
 yaw=radians;display.rotation.y=yaw;dirty=true;matchReference();
 const i=azimuthIndex(yaw);
 for(const [k,b] of [...$('dirs').children].entries())b.setAttribute('aria-pressed',k===i);
 $('az').textContent=compass[i]+'  ·  '+((360-T.MathUtils.radToDeg(yaw)%360+180)%360).toFixed(0)+'°  ·  Jogo '+toGame(i);
}
// Preview-only joint sweep. This does not add an animation to the GLB.
function neutral(){
 if(!mixer)return;
 mixer.stopAllAction();
 for(const b of model.bones)b.quaternion.identity();
 dirty=true;
}
function inspect(value){
 if(!isPilot)return;
 neutral();
 $('joint').value=value;
 const amount=Math.abs(value)/100,sign=Math.sign(value),suffix=sign<0?'D':'E';
 $('jointN').textContent=value?(sign<0?'Dir. ':'Esq. ')+Math.abs(value)+'%':'Neutro';
 if(!value){mixer.clipAction(model.clip).play();mixer.setTime(0);return}
 play(false);
 const bone=name=>model.root.getObjectByName(name+'_'+suffix);
 bone('Braco').rotation.z=sign*.48*amount;
 bone('Cotovelo').rotation.x=-.86*amount;
 bone('Mao').rotation.z=sign*.48*amount;
 bone('Coxa').rotation.x=-.78*amount;
 bone('Joelho').rotation.x=1.14*amount;
 bone('Tornozelo').rotation.x=-.36*amount-.22*amount*amount;
 model.root.getObjectByName('Cabeca').rotation.y=sign*.36*amount;
}
$('joint').oninput=()=>{if(!locked)inspect(+$('joint').value)};
function play(on){
 if(on&&+$('joint').value)inspect(0);
 playing=on;pressed('play',on);
 $('play').textContent=(on?'Ⅱ  ':'▶  ')+(isPilot?'Repouso':'Girar');
}
function draw(t){
 requestAnimationFrame(draw);
 if(document.hidden||locked)return;
 const dt=Math.min(.06,(t-previous)/1000);previous=t;
 if(playing&&model){
  if(mixer)mixer.update(dt);else turn(yaw+dt*.57);
  dirty=true;
 }
 if(dirty){renderer.render(scene,camera);dirty=false}
}
requestAnimationFrame(draw);
compass.forEach((label,i)=>{
 const b=document.createElement('button');b.textContent=label;b.title=i*45+'°';
 b.onclick=()=>{if(!isPilot)play(false);turn(angle(i))};$('dirs').append(b);
});
$('play').onclick=()=>play(!playing);
view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,elevation];if(!isPilot)play(false)};
view.onlostpointercapture=()=>drag=null;
view.onpointermove=e=>{
 if(!drag)return;
 turn(drag[2]+(e.clientX-drag[0])*.012);
 elevation=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.22,-35,75);
 $('camera').value=String(elevation);if(!$('camera').value)$('camera').value='manual';resize();
};
$('camera').onchange=()=>{elevation=+$('camera').value;resize()};
function magnify(k){zoom=T.MathUtils.clamp(zoom*k,.55,3.5);resize()}
view.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.001))};
$('plus').onclick=()=>magnify(1.15);$('minus').onclick=()=>magnify(1/1.15);
$('reset').onclick=()=>{zoom=1;$('camera').value='8';elevation=8;turn(0);resize()};
function split(on){
 compare=on;matchReference();pressed('compare',on);$('original').hidden=!on;
 view.style.left=on?'50%':'0';resize();
}
$('compare').onclick=()=>split(!compare);
function refresh(){
 let tris=0;
 for(const [name,meshes] of Object.entries(model.groups))for(const m of meshes){
  m.visible=!settings.hidden.includes(name);m.material.wireframe=wire;
  if(m.visible)tris+=(m.geometry.index||m.geometry.attributes.position).count/3;
 }
 $('tris').textContent=tris.toLocaleString('pt-BR');$('bones').textContent=model.bones.length;
 $('export').disabled=!tris;$('undo').disabled=!history.length;dirty=true;
}
$('wire').onclick=()=>{wire=!wire;pressed('wire',wire);refresh()};
function dispose(){
 if(!model)return;
 mixer?.stopAllAction();display.remove(model.root);
 model.wardrobe?.dispose();
 const resources=new Set();
 model.root.traverse(m=>{if(m.isMesh)for(const item of [m.geometry,m.material,m.material.map,m.skeleton])resources.add(item)});
 resources.forEach(r=>r?.dispose());
}
function labels(){
 $('tolN').textContent=$('tol').value;
 $('scaleN').textContent=(+$('scale').value/100).toFixed(2).replace('.',',')+' m';
 $('depthN').textContent=$('depth').value+' %';
}
function controls(){
 for(const k of ['scale','depth','tol'])$(k).value=settings[k];
 labels();$('groups').replaceChildren();
 for(const [name,meshes] of Object.entries(model.groups)){
  const label=document.createElement('label'),input=document.createElement('input'),n=document.createElement('span');
  input.type='checkbox';input.checked=!settings.hidden.includes(name);n.textContent=meshes.length;
  input.onchange=()=>{remember();settings.hidden=input.checked?settings.hidden.filter(x=>x!==name):settings.hidden.concat(name);refresh()};
  label.append(input,name,n);$('groups').append(label);
 }
 refresh();
}
function remember(){history.push(structuredClone(settings));if(history.length>20)history.shift()}
const closet=dressing({get:()=>settings.look,apply:changeLook,store:storeDraft,notice});
function changeLook(look){
 if(!isPilot||locked)return;
 if(JSON.stringify(look)===JSON.stringify(settings.look))return;
 remember();settings.look=look;model.wardrobe.apply(look);
 closet.sync();refresh();
}
let slot=-1;
function matchReference(){
 if(!compare||!isPilot)return;
 const which=[1,1,3,0,0,0,2,1][azimuthIndex(yaw)];
 const thumb=$('sources').querySelectorAll('img')[which];
 if(!thumb)return;
 const img=$('original').querySelector('img');
 if(img.alt!==thumb.alt){img.src=thumb.src;img.alt=thumb.alt}
}
function thumbnails(){
 $('sources').replaceChildren();
 const names=isPilot?['Frente','Costas','Perfil E','Perfil D']:['Frente','Costas','Perfil'];
 names.forEach((name,i)=>{
  const b=document.createElement('button');b.className='source';
  const source=refs[i],label=document.createElement('span');label.textContent=name;
  if(source){
   const img=new Image();img.src=source.toDataURL();img.alt=name;b.append(img);
   if(!i){$('original').querySelector('img').src=img.src;$('original').querySelector('img').alt=name;}
  }else b.append('＋');
  b.onclick=()=>{
   if(!isPilot){slot=i;$('file').click();return}
   play(false);inspect(0);$('camera').value='0';elevation=0;zoom=1;turn(angle([4,0,6,2][i]));$('original').querySelector('img').src=b.firstChild.src;$('original').querySelector('img').alt=name;split(true);
  };
  b.append(label);$('sources').append(b);
 });
}
function build(pilot,images,next=defaults(),action='new'){
 if(locked)throw Error('Aguarde o término da exportação.');
 next.look=pilot?readSuit(next.look):suit();
 const target=pilot?reconstruct(board,next.depth/100,next.scale/100):volume(images,next.depth/100,next.tol);
 if(pilot)target.wardrobe.apply(next.look);
 if(!pilot){target.root.scale.setScalar(next.scale/120);target.root.userData.meters=next.scale/100}
 if(action==='edit')remember();
 if(action==='new')history=[];
 const run=action==='new'?pilot&&!matchMedia('(prefers-reduced-motion: reduce)').matches:playing;
 dispose();model=target;refs=images;isPilot=pilot;settings=next;
 $('jointLabel').hidden=$('joint').hidden=!pilot;
 $('joint').value=0;$('jointN').textContent='Neutro';
 display.add(model.root);
 mixer=model.clip?new T.AnimationMixer(model.root):null;
 if(mixer)mixer.clipAction(model.clip).play();
 play(run);
 if(action==='new'){
  wire=false;pressed('wire',false);$('reset').click();split(false);thumbnails();
 }
 $('title').textContent=pilot?'Dr. Axio':'Estudo de volume';
 $('mode').textContent=pilot?'PILOTO   /   001':'IMPORTAÇÃO   /   LOCAL';
 $('custom').hidden=pilot;
 $('state').textContent=pilot?'Malha assistida · 4 vistas · Sem publicação':'Volume estimado · '+(images[2]?'Com perfil':'Sem perfil')+(images[1]?' · Costas importadas':' · Costas espelhadas');
 $('explain').textContent=pilot?'Deslize o teste para flexionar cada lado. O GLB inclui o repouso e os componentes visíveis. A pose de teste é temporária.':'Estimativa por silhueta, sem esqueleto. Revise o volume, a anatomia e a textura antes de usar.';
 $('help').textContent=pilot?'Selecione uma vista para comparar. Importe um PNG, JPG ou WebP de corpo inteiro com fundo liso.':'Clique nas vistas para substituir. Importe na ordem frente, costas e perfil voltado à direita. Até 8 MB por imagem.';
 for(const id of ['save','compare','wire','play','restore','scale','depth'])$(id).disabled=false;
 if(action==='new')closet.mount(pilot);else closet.sync();
 controls();resize();
}
for(const k of ['scale','depth','tol']){
 $(k).oninput=labels;
 if(k!=='tol')$(k).onchange=safe(()=>{try{build(isPilot,refs,{...settings,[k]:+$(k).value},'edit')}finally{controls()}});
}
$('make').onclick=safe(()=>build(false,refs,{...settings,tol:+$('tol').value},'edit'));
$('undo').onclick=safe(()=>{if(!history.length||locked)return;
 const prev=history.at(-1);
 if(isPilot&&prev.scale===settings.scale&&prev.depth===settings.depth){
  settings=prev;model.wardrobe.apply(prev.look);controls();closet.sync();
 }else build(isPilot,refs,prev,'undo');
 history.pop();refresh();});
$('restore').onclick=safe(()=>build(isPilot,refs,defaults(),'edit'));
$('add').onclick=()=>{slot=-1;$('file').click()};
$('file').onchange=safe(async()=>{
 const files=[...$('file').files];$('file').value='';
 if(!files.length)return;
 const index=slot;
 if(files.length>(index<0?3:1))throw Error('Selecione uma vista por espaço ou até três imagens na importação.');
 const images=index<0?[]:refs.slice();
 for(const [i,file] of files.entries())images[index<0?i:index]=await decode(file);
 build(false,images,index<0?defaults():settings);
});
function fromURL(url){
 const img=new Image();img.src=url;
 return img.decode().then(()=>{const c=canvas(img.width,img.height);c.getContext('2d').drawImage(img,0,0);return c});
}
function pilot(){
 const images=axio.columns.slice(0,-1).map((x,i)=>{
  const c=canvas(axio.columns[i+1]-x,780);c.getContext('2d').drawImage(board,-x,-120);return c;
 });
 return images;
}
$('pilot').onclick=safe(()=>build(true,pilot()));
function storeDraft(value,key='latest'){
 return new Promise((resolve,reject)=>{
  const db=indexedDB.open('names.avatar.lab.v1',1);
  db.onupgradeneeded=()=>db.result.createObjectStore('studies');
  db.onerror=()=>reject(Error('O navegador bloqueou o armazenamento local.'));
  db.onsuccess=()=>{
   const tx=db.result.transaction('studies',value?'readwrite':'readonly'),store=tx.objectStore('studies');
   const req=value?store.put(value,key):store.get(key);
   tx.oncomplete=()=>{db.result.close();resolve(req.result)};
   tx.onabort=()=>{db.result.close();reject(Error('Não foi possível acessar o estudo local.'))};
  };
 });
}
$('save').onclick=safe(async()=>{
 await storeDraft({isPilot,settings,sources:isPilot?[]:refs.map(c=>c?.toDataURL())});
 notice('Último estudo salvo neste navegador.');
});
$('open').onclick=safe(async()=>{
 const d=await storeDraft();if(!d)throw Error('Nenhum estudo salvo neste navegador.');
 if(d.isPilot&&!board)throw Error('Abra a edição com a prancha do piloto.');
 build(d.isPilot,d.isPilot?pilot():await Promise.all(d.sources.map(u=>u&&fromURL(u))),d.settings);
 notice('Estudo local restaurado.');
});
$('export').onclick=safe(async()=>{
 if(locked)return;locked=true;$('export').disabled=true;
 const t=mixer?.time,pose=+$('joint').value;$('joint').disabled=true;
 try{
  neutral();model.root.updateMatrixWorld(true);
  // Keep the studio camera, pedestal and preview heading out of the GLB.
  const output=new T.Scene();
  output.children=isPilot?model.root.children.slice():[model.root];
  output.userData={...model.root.userData,hidden:settings.hidden,depth:settings.depth};
  const alternate=isPilot&&settings.look.parts.some(Boolean);
  if(alternate)output.userData.outfit=readSuit(settings.look);
  const data=await new GLTFExporter().parseAsync(output,{binary:true,onlyVisible:true,
   animations:model.clip?[model.clip]:[],maxTextureSize:2048});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));
  link.download=alternate?'Dr-Axio-Visual.glb':isPilot?'Dr-Axio.glb':'Estudo.glb';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  notice('GLB exportado com os componentes visíveis.');
 }finally{
  $('joint').disabled=false;
  if(pose)inspect(pose);
  else if(mixer){mixer.clipAction(model.clip).play();mixer.setTime(t)}
  locked=false;refresh();
 }
});
for(const id of ['save','export','compare','wire','play','undo','restore','scale','depth','pilot'])$(id).disabled=true;
$('pilot').hidden=!__PILOT__;$('mode').textContent='ESTÚDIO LOCAL';$('title').textContent='Importe uma vista';$('state').textContent='Aguardando uma referência frontal';
if(__PILOT__)safe(async()=>{
 board=await fromURL(__PILOT__);
 if(board.width!==1536||board.height!==1024)throw Error('Prancha incompatível com a calibração do Dr. Axio.');
 $('pilot').disabled=false;build(true,pilot());
})();
