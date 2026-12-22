import {installStudio} from './dual.js';
import {models} from './catalog.js';
import {extra} from './catalog.js';
import {install} from './lab.js';
import {pack} from './pack.js';
import {quality} from './core.js';
const $=id=>document.getElementById(id);
const art=JSON.parse($('art').textContent);
$('art').remove();
const url=blob=>URL.createObjectURL(blob);
const workURL=url(new Blob([$('job').textContent],{type:'application/javascript'}));
const worker=new Worker(workURL);
URL.revokeObjectURL(workURL);
const names={verbena:'Verbena',noctis:'Noctis',apostelwein:'Apostelwein',promethea:'Promethea',wanda:'Wanda',axio:'Dr. Axio',...extra};
const compass=['N','NE','L','SE','S','SO','O','NO'];
const labels=['Costas','Nordeste','Perfil','Sudeste','Frente','Sudoeste','Esquerda','Noroeste','Arte'];
const positions=[[.34,.639],[.657,.65],[.538,.768],[.43,.724],[.787,.70],[.236,.703]];
const collection=new Map();
let selected,index=0,mode='ink',zoom=1,dx=0,dy=0,timer,pending=Promise.resolve(),db;
function tell(t){$('notice').textContent=t}
function fail(e){tell(e.message||String(e))}
function defaults(id){return id==='axio'?{ink:12,hatch:6,fit:0}:{...quality}}
function button(text,click){
 const b=document.createElement('button');b.textContent=text;b.onclick=click;return b;
}
function setMode(key){
 mode=key;
 for(const k of ['raw','ink','scene'])$(k).classList.toggle('on',k===mode);
 $('env').hidden=key!=='scene';$('sheet').hidden=key==='scene';
 $('stage').classList.toggle('night',key==='scene');
 resetZoom();show();
}
function useZoom(){
 $('figure').style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')';
 $('zoom').textContent=Math.round(zoom*100)+'%';
 $('shadow').hidden=zoom!==1;
}
function resetZoom(){zoom=1;dx=dy=0;useZoom()}
for(const [k,d] of [['minus',-.25],['plus',.25]])$(k).onclick=()=>{zoom=Math.min(3,Math.max(1,zoom+d));if(zoom===1)resetZoom();useZoom()};
$('zoom').onclick=resetZoom;
function drag(el,fn,end=()=>{}){
 let start;
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY];fn(e,start,true)};
 el.onpointermove=e=>{if(start)fn(e,start,false)};
 el.onpointerup=e=>{if(start)end(e,start);start=null};
 el.onpointercancel=()=>start=null;
}
let offset;
drag($('figure'),(e,s,first)=>{
 if(first)offset=[dx,dy];
 const lim=(v,max)=>Math.min(max,Math.max(-max,v));
 dx=lim(offset[0]+e.clientX-s[0],$('figure').width*(zoom-1)/2);
 dy=lim(offset[1]+e.clientY-s[1],$('figure').height*(zoom-1)/2);useZoom();
});
for(const k of ['scene','ink','raw'])$(k).onclick=()=>setMode(k);
if(art.library)$('room').style.backgroundImage='url('+art.library+')';
else $('scene').hidden=true;
function scene(){
 const room=$('room');room.replaceChildren();
 const list=[...collection.values()].filter(o=>o.result&&names[o.id]&&o!==selected);
 list.splice(Math.min(positions.length-1,[...collection.keys()].indexOf(selected.id)),0,selected);
 list.slice(0,6).forEach((o,i)=>{
  if(!o?.result)return;
  const r=o.result,front=r.views.findIndex(v=>v.dir===4);
  if(front<0&&o!==selected)return;
  const a=document.createElement('div'),img=new Image();
  const frame=r.frames[o===selected?index:front];
  img.src=frame.inkURL;img.alt=o.name;a.title=o.name;a.className='actor';
  a.append(img);room.append(a);
  function move(x,y){
   a.style.left=x*100+'%';a.style.top=y*100+'%';a.style.zIndex=Math.round(y*1000);
   a.style.height=((o.scale16?.cm||models[o.id]?.cm||175)*18.6/175)*(1+.34*(y-.65))+'%';
   a.style.transform='translate('+(-frame.pivot[0]*100)+'%,'+(-frame.pivot[1]*100)+'%)';
  }
  move(...(o.pos||positions[i]));
  drag(a,(e,s,first)=>{
   if(first)return;
   const b=room.getBoundingClientRect();
   o.pos=[Math.max(.12,Math.min(.88,(e.clientX-b.left)/b.width)),Math.max(.57,Math.min(.805,(e.clientY-b.top)/b.height))];move(...o.pos);
  });
 });
}
function show(){
 const o=selected,r=o?.result;
 const busy=!r||o.busy;
 for(const k of ['studio','motion','save','png','pack','edit','reset','raw','ink','scene'])$(k).disabled=busy;
 for(const c of $('sliders').querySelectorAll('input'))c.disabled=!r;
 $('scale').hidden=mode==='scene'||!r;
 $('name').textContent=o?.name||'Importe uma prancha';
 $('tag').textContent=mode==='scene'?'BIBLIOTECA DOS MUNDOS':o?.id==='axio'?'REFERÊNCIA DE TRAÇO':'ESTÚDIO DE TRAÇO';
 $('angles').replaceChildren();$('compass').replaceChildren();
 if(!r){
  if(mode==='scene')$('room').replaceChildren();
  $('figure').removeAttribute('src');$('dim').textContent='';
  $('status').textContent=o?'Preparando vistas…':'Importe uma imagem para começar.';return;
 }
 if(!r.frames[index])index=0;
 const f=r.frames[index],v=r.views[index];
 if(mode==='scene')scene();
 else $('figure').src=mode==='raw'?f.rawURL:f.inkURL;
 $('dim').textContent=mode==='scene'?'ARRASTE AS FIGURAS':mode==='ink'?f.width+' × '+f.height+' PX  /  PNG':'RECORTE ORIGINAL';
 r.views.forEach((v,i)=>{
  const btn=button(v.title,()=>{index=i;resetZoom();show()});
  const image=new Image();image.src=r.frames[i].inkURL;image.alt='';btn.prepend(image);
  btn.classList.toggle('on',i===index);$('angles').append(btn);
 });
 let n=0;
 compass.forEach((name,i)=>{
  const available=r.views.some(v=>v.dir===i);
  const span=document.createElement('span');span.textContent=name;
  if(available){span.className='yes';n++}
  span.title=labels[i]+(available?' disponível':' ausente');$('compass').append(span);
 });
 $('status').textContent=n+' vistas direcionais na prancha. '+(o.checked?'O estúdio calcula 8 lados. ':'')+(v.dir===null?'Arte fora da sequência. ':'')+
  (o.checked?'Recortes revisados. ':'Confira as vistas antes de exportar. ')+r.warnings.join(' ');
 $('motion').disabled=busy||!o.checked;
 $('motion').hidden=!!extra[o.id];
 $('studio').disabled=busy||!o.checked;
 $('pack').disabled=$('png').disabled=busy||!o.checked;
 $('png').title=o.checked?'Baixar a vista HQ atual':'Confirme os recortes antes de exportar.';
}
function controls(){
 for(const [key,title,max] of [['ink','Contorno',100],['hatch','Hachuras',100],['fit','Proporção HQ',35]]){
  const label=document.createElement('label'),input=document.createElement('input'),out=document.createElement('output');
  label.textContent=title;input.type='range';input.min=0;input.max=max;input.id='s-'+key;
  out.id='o-'+key;label.append(out,input);$('sliders').append(label);
  input.oninput=()=>{
   const o=selected;
   out.value=input.value;o.config[key]=+input.value;o.busy=true;o.serial++;
   clearTimeout(timer);show();timer=setTimeout(()=>{timer=null;render(o).catch(fail)},200);
  };
 }
}
function sync(){
 for(const key in selected.config)$('s-'+key).value=$('o-'+key).value=selected.config[key];
}
$('reset').onclick=()=>{selected.config=defaults(selected.id);sync();render(selected).catch(fail)};
function dispose(r){
 if(!r)return;
 for(const f of r.frames){URL.revokeObjectURL(f.rawURL);URL.revokeObjectURL(f.inkURL)}
 URL.revokeObjectURL(r.faceURL);
}
function run(payload){
 const ask=()=>new Promise((resolve,reject)=>{
  worker.onmessage=e=>e.data.error?reject(Error(e.data.error)):resolve(e.data);
  worker.onerror=()=>reject(Error('O navegador não conseguiu processar a prancha.'));
  worker.postMessage(payload);
 });
 return pending=pending.then(ask,ask);
}
async function render(o,views=o.views){
 const serial=++o.serial;
 o.busy=true;if(o===selected)show();
 const config={...o.config};
 try{
  const r=await run({id:o.id,blob:o.blob,template:o.template,views,config});
  if(serial!==o.serial)return;
  dispose(o.result);o.result=r;o.views=r.views;o.last=config;
  for(const f of r.frames){f.rawURL=url(f.raw);f.inkURL=url(f.ink)}
  o.face.src=r.faceURL=url(r.face);
  o.subtitle.textContent=o.id==='axio'?'Referência HQ':(o.scale16?.cm||models[o.id]?.cm||175)+' cm · '+r.views.length+' vistas';
  if(o===selected)tell('Processamento local • original preservado');
  if(mode==='scene'&&selected?.result&&o!==selected)scene();
 }catch(e){
  if(serial===o.serial&&o.last){o.config={...o.last};if(o===selected)sync()}
  throw e;
 }finally{
  if(serial===o.serial){
   o.busy=false;if(o===selected)show();
  }
 }
}
function choose(o){
 if(selected?.busy&&timer){clearTimeout(timer);timer=null;render(selected).catch(fail)}
 selected=o;index=Math.max(0,o.views?.findIndex(v=>v.dir===4)??0);
 for(const a of collection.values())a.card.classList.toggle('on',a===o);
 sync();setMode(mode==='scene'?'scene':'ink');
 if(!o.result&&!o.busy)render(o).catch(fail);
}
function add(o){
 o.serial=0;o.face=new Image();o.face.alt='';
 const name=document.createElement('div');name.textContent=o.name;
 o.subtitle=document.createElement('small');o.subtitle.textContent='Preparando…';name.append(o.subtitle);
 o.card=button('',()=>choose(o));o.card.title=o.name;o.card.className='card';o.card.append(o.face,name);
 collection.set(o.id,o);$('cards').append(o.card);$('count').textContent=String(collection.size).padStart(2,'0');
}
function openDB(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('names-hq-14',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('boards',{keyPath:'id'});
  req.onsuccess=()=>{db=req.result;const rows=db.transaction('boards').objectStore('boards').getAll();
   rows.onsuccess=()=>resolve(rows.result);rows.onerror=reject};
  req.onerror=reject;
 });
}
function persist(done=tell){

 if(!db)return done('Armazenamento local indisponível. Use o download em PNG.');
 const {id,name,views,blob,config,checked,template}=selected;
 const tx=db.transaction('boards','readwrite');
 tx.oncomplete=()=>done(name+' salvo neste navegador.',true);tx.onabort=()=>done('Falha ao salvar. Confira o espaço livre.',false);
 tx.objectStore('boards').put({id,name,views,blob:names[id]?null:blob,config,checked,template,lab:selected.lab,scale16:selected.scale16});
};
$('save').onclick=()=>persist();
$('png').onclick=()=>{
 const o=selected,r=o.result;
 if(!o.checked||o.busy)return;
 const link=document.createElement('a');link.href=r.frames[index].inkURL;
 link.download=o.name.replace(/[^\p{L}\d-]+/gu,'-')+'-'+r.views[index].title+'.png';link.click();
};
$('upload').onclick=()=>$('file').click();
$('file').onchange=async()=>{
 const blob=$('file').files[0];$('file').value='';
 if(!blob)return;
 const o={id:crypto.randomUUID(),name:blob.name.replace(/\.[^.]+$/,'').slice(0,42)||'Avatar',
  blob,template:'auto',config:defaults(),checked:false};
 $('upload').disabled=true;tell('Lendo a prancha…');
 try{
  add(o);await render(o);choose(o);o.card.scrollIntoView({block:'nearest'});await openEditor();
 }catch(e){o.card?.remove();collection.delete(o.id);$('count').textContent=String(collection.size).padStart(2,'0');fail(e)}
 finally{$('upload').disabled=false}
};
let draft,active,boardImage,dragBox;
const board=$('board'),ctx=board.getContext('2d');
function draw(){
 const r=selected.result,s=board.width/r.w,t=board.height/r.h;
 ctx.clearRect(0,0,board.width,board.height);ctx.drawImage(boardImage,0,0,board.width,board.height);
 draft.forEach(({x,y,w,h},i)=>{
  ctx.strokeStyle=i===active?'#ffd185':'#8ddfe5';ctx.lineWidth=i===active?5:2;
  ctx.strokeRect(x*s,y*t,w*s,h*t);
  ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(x*s,y*t,32,32);ctx.fillStyle='#101620';ctx.font='bold 23px sans-serif';ctx.fillText(i+1,x*s+8,y*t+25);
 });
 if(dragBox){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.strokeRect(...dragBox)}
}
function updateEditor(){
 $('item').replaceChildren(...draft.map((v,i)=>new Option((i+1)+' · '+v.title,i)));
 $('item').value=active;$('direction').value=draft[active].dir??8;
 $('add').disabled=draft.length>=9;$('del').disabled=draft.length===1;draw();
}
async function openEditor(){
 const o=selected;
 draft=structuredClone(o.views);active=index;$('msg').textContent='';
 const img=await createImageBitmap(o.blob);
 if(selected!==o){img.close();return}
 boardImage=img;board.width=Math.min(o.result.w,1000);board.height=Math.round(board.width*o.result.h/o.result.w);
 updateEditor();$('editor').showModal();
}
$('edit').onclick=()=>openEditor().catch(fail);
$('editor').onclose=()=>{boardImage?.close();boardImage=null};
$('close').onclick=()=>$('editor').close();
$('item').onchange=e=>{active=+e.target.value;updateEditor()};
$('direction').replaceChildren(...labels.map((l,i)=>new Option((compass[i]||'—')+' · '+l,i)));
$('direction').onchange=e=>{
 const i=+e.target.value;
 Object.assign(draft[active],{dir:i===8?null:i,title:labels[i]});updateEditor();
};
$('del').onclick=()=>{draft.splice(active,1);active=0;updateEditor()};
$('add').onclick=()=>{
 const i=labels.findIndex((_,i)=>!draft.some(v=>(v.dir??8)===i));
 draft.push({x:0,y:0,w:0,h:0,dir:i===8?null:i,title:labels[i]});
 active=draft.length-1;updateEditor();$('msg').textContent='Desenhe o novo recorte.';
};
$('auto').onclick=()=>{draft=structuredClone(selected.result.detected);active=0;updateEditor()};
drag(board,(e,s)=>{
 const r=board.getBoundingClientRect(),x=board.width/r.width,y=board.height/r.height;
 dragBox=[(s[0]-r.x)*x,(s[1]-r.y)*y,(e.clientX-s[0])*x,(e.clientY-s[1])*y];draw();
},()=>{
 const [x,y,w,h]=dragBox,r=selected.result;
 const X=n=>Math.max(0,Math.min(r.w,Math.round(n*r.w/board.width)));
 const Y=n=>Math.max(0,Math.min(r.h,Math.round(n*r.h/board.height)));
 if(Math.abs(w)>5&&Math.abs(h)>5)Object.assign(draft[active],{x:X(Math.min(x,x+w)),y:Y(Math.min(y,y+h)),w:Math.abs(X(x+w)-X(x)),h:Math.abs(Y(y+h)-Y(y)),label:0});
 else{
  const i=draft.findIndex(v=>X(x)>=v.x&&Y(y)>=v.y&&X(x)<v.x+v.w&&Y(y)<v.y+v.h);if(i>=0)active=i;
 }
 dragBox=null;updateEditor();
});
$('apply').onclick=async()=>{
 $('apply').disabled=true;$('msg').textContent='Verificando…';
 const o=selected,idx=active;
 try{
  await render(o,structuredClone(draft));o.checked=true;
  if(selected===o){index=idx;setMode('ink')}
  $('editor').close();
 }catch(e){$('msg').textContent=e.message}
 finally{$('apply').disabled=false}
};
async function init(){
 controls();
 const saved=await openDB().catch(()=>[]);
 for(const [id,name] of Object.entries(names)){
  if(!art[id])continue;
  const bytes=Uint8Array.from(atob(art[id].split(',')[1]),c=>c.charCodeAt(0));
  add({id,name,template:id,config:defaults(id),checked:true,...saved.find(o=>o.id===id),blob:new Blob([bytes],{type:'image/webp'})});
  delete art[id];
 }
 for(const o of saved)if(!names[o.id]&&o.blob)add(o);
 const all=[...collection.values()];
 if(!all.length){show();tell('Pronto para importar.');return}
 const base=collection.get('axio');
 if(base)await run({calibrate:base.blob}).catch(fail);
 if(!selected)choose(all[0]);
 for(const o of all.slice(0,20))if(!o.busy&&!o.result)await render(o).catch(fail);
}
installStudio({current:()=>selected,known:collection,names,save:persist,art,show,fail});
install({current:()=>selected,names,known:collection,save:persist,edit:openEditor,fail});
init().catch(fail);
$('pack').onclick=async()=>{
 const o=selected;
 if(!o.checked||o.busy)return;
 $('pack').disabled=true;
 try{
  const link=document.createElement('a');
  link.download=o.name.replace(/[^\p{L}\d-]+/gu,'-')+'-HQ.zip';
  link.href=url(await pack(o,compass));link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  tell('Pacote de '+o.name+' pronto • HQ, leve e avatar.json');
 }catch(e){fail(e)}
 finally{show()}
};
