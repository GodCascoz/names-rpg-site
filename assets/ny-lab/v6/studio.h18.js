import {reference} from '../v3/catalog.h18.js?rev=afaed6b';
import {periods,climates} from '../v11/atmosphere.h18.js?rev=84d0e7d';
import {scene,project,item,types,shapes,bases,slots,history,terrain,validate} from './world.h18.js?rev=afaed6b';
import {figures,models,directions,motions,duration} from './figure.h18.js?rev=afaed6b';
import {render,advance} from './canvas.h18.js?rev=afaed6b';
import {library,prepare,download,data,decode,background,unpack,bundle} from './storage.h18.js?rev=afaed6b';
import {layout} from './layout.js';
import {names} from '../v4/rooms.h18.js?rev=84d0e7d';

const options=list=>Object.fromEntries(list.map((v,i)=>[i,v]));
const strings=list=>Object.fromEntries(list.map(v=>[v,v]));
const baseNames=Object.fromEntries(bases.map(key=>[key,models[key].name]));
const anatomy=strings(['Masculina','Feminina','Andrógina','Humanoide','Animal','Monstruosa','Sintética','Alienígena']);
const modes={world:'World Editor',avatar:'Fábrica de Avatares',play:'Jogar'};
const png='image/png,image/webp,image/jpeg';
function el(parent,tag,text){
 const n=document.createElement(tag);if(text!==undefined)n.textContent=text;parent.append(n);return n;
}
function select(n,dict,v){
 n.replaceChildren();
 for(const [key,label] of Object.entries(dict))n.add(new Option(label,key));
 n.value=String(v);return n;
}
export function mount(host,mode,uid,publisher){
 const root=host.attachShadow({mode:'open'});root.innerHTML=layout;
 const $=id=>root.getElementById(id),cv=root.querySelector('canvas'),c=cv.getContext('2d');
 const left=$('left'),bar=$('bar'),right=$('right'),status=$('status');
 const db=library(uid),fig=figures(),images=new Map(),arts=new Map();
 const s={mode,fig,images,sel:-1,dir:0,motion:'walk',guide:true,mesh:false,pending:[],drag:null,player:null};
 let publishing=false;
 let stack=history(project()),index=0,slot=0,tool='select',template=1,token=0,closed=false,loaded=false,gesture,frame,last=0,dirty=true,sound;
 const p=()=>stack.value,map=()=>p().maps[index];
 const tell=t=>status.textContent=t;
 const attempt=fn=>async(...args)=>{try{await fn(...args)}catch(e){tell(e.message||'Não foi possível concluir a operação.')}};
 function button(parent,text,fn,active=false){
  const b=el(parent,'button',text);b.type='button';if(active)b.setAttribute('aria-pressed','true');
  b.onclick=attempt(fn);return b;
 }
 function field(parent,title,value,fn,choices,kind='text'){
  const label=el(parent,'label',title),n=el(label,choices&&!Array.isArray(choices)?'select':'input');
  n.setAttribute('aria-label',title);
  if(n.tagName==='SELECT')select(n,choices,value);
  else{
   if(Array.isArray(choices)){kind='number';[n.min,n.max,n.step]=choices}
   n.type=kind;n.maxLength=kind==='text'?96:240;
   if(kind==='checkbox')n.checked=value;else n.value=value;
  }
  n.onchange=attempt(async()=>{
   if(!n.checkValidity()||kind==='number'&&n.value===''){n.value=value;tell('Confira o intervalo do campo.');return}
   await fn(kind==='checkbox'?n.checked:typeof value==='number'?Number(n.value):n.value);
  });return n;
 }
 function upload(parent,title,fn,accept=png){
  const n=el(el(parent,'label',title),'input');n.type='file';n.setAttribute('aria-label',title);n.accept=accept;
  n.onchange=attempt(async()=>{
   const file=n.files[0];n.value='';if(!file)return;
   const id=token,src=await data(file);
   if(accept===png){
    const image=await decode(src);
    if(closed||id!==token){image.close();return}
    images.set(src,image);
   }else if(!/^data:audio\/(mpeg|ogg|wav);base64,/.test(src))throw Error('Use MP3, OGG ou WAV.');
   if(!closed&&id===token)fn(src);
  });
 }
 const pair=parent=>{const n=el(parent,'div');n.className='pair';return n};
 function clear(){s.pending=[];s.drag=null;s.player=null;gesture=null;tool='select';s.sel=-1;sound?.pause()}
 function change(fn,note='Alteração no rascunho. Salve antes de sair.'){
  const focus=root.activeElement;
  const label=focus?.getAttribute('aria-label')||focus?.closest('label')?.firstChild?.textContent||focus?.textContent;
  stack.edit(q=>{fn(q,q.maps[index],q.hero);validate(q,false)},s.mode==='world'&&s.sel>=0&&(!focus||focus.tagName==='CANVAS')?'Elemento '+(s.sel+1):label?.slice(0,36)||modes[s.mode]);
  tell(note);refresh();
 }
 function reset(){clear();index=Math.min(index,p().maps.length-1);if(s.mode==='play')s.mode='world';refresh()}
 function projectControls(){
  el(left,'h3','Projeto local');
  field(left,'Nome do projeto',p().name,v=>change(q=>q.name=v));
  field(left,'Histórico de alterações',stack.position,v=>{stack.go(v);reset();tell('Histórico restaurado.')},options(stack.entries.map((text,i)=>(i+1)+' · '+text)));
  el(left,'small','Rascunho e versões ficam nesta conta e neste navegador. Exporte o JSON para guardar uma cópia.');
 }
 function world(){
  const m=map(),o=m.parts[s.sel];
  el(left,'h2','Cenário');
  field(left,'Ambiente',index,v=>{index=v;clear();refresh()},options(p().maps.map(x=>x.name)));
  field(left,'Nome do ambiente',m.name,v=>change((q,r)=>r.name=v));
  upload(left,'Substituir imagem de fundo',src=>{
   const img=images.get(src);if(Math.min(img.width,img.height)<128)throw Error('Use uma imagem de pelo menos 128 × 128.');
   change((q,r)=>{
    const scale=([x,y])=>[x/r.w*img.width,y/r.h*img.height];
    r.origin=scale(r.origin);for(const part of r.parts)part.pts=part.pts.map(scale);
    r.image=src;r.w=img.width;r.h=img.height;
   },'Imagem substituída. Revise os contornos e a escala.');
  });
  const dims=pair(left);
  for(const [key,title,range] of [['ppm','Pixels / m',[10,250,1]],['angle','Ângulo (°)',[15,75,1]]])
   field(dims,title,m[key],v=>change((q,r)=>r[key]=v),range);
  const lighting=pair(left);
  field(lighting,'Período',m.period??'Dia',v=>change((q,r)=>r.period=v),strings(periods));
  field(lighting,'Clima',m.climate,v=>change((q,r)=>r.climate=v),strings(climates));
  const levels=pair(left);
  field(levels,'Sombra extra',m.night,v=>change((q,r)=>r.night=v),[0,.85,.05]);
  field(levels,'Clima (%)',m.intensity??75,v=>change((q,r)=>r.intensity=v),[0,100,5]);
  field(left,'Aves, vaga-lumes e estrelas',m.life??false,v=>change((q,r)=>r.life=v),null,'checkbox');
  el(left,'h3','Adicionar cenário');
  field(left,'Modelo',template,v=>template=v,options([...names,'Imagem própria']));
  function add(next){
   if(p().maps.length>=12)throw Error('Máximo de 12 ambientes.');
   clear();index=p().maps.length;
   change(q=>q.maps.push(next),'Ambiente adicionado ao projeto.');
  }
  const create=()=>{
   left.querySelector('[data-custom]')?.remove();
   if(template!==names.length)add(scene(template));
   else{
    upload(left,'Imagem do cenário',src=>{
     const img=images.get(src);
     if(Math.min(img.width,img.height)<128)throw Error('Use uma imagem de pelo menos 128 × 128.');
     add({...scene(),image:src,w:img.width,h:img.height,origin:[img.width/2,img.height/2],name:'Novo ambiente',parts:[]});
    });
    left.lastChild.dataset.custom='';left.lastChild.querySelector('input').click();
   }
  };
  button(left,'＋ Novo ambiente',create);
  if(p().maps.length>1)button(left,'Excluir ambiente',()=>{
   if(p().maps.some(r=>r.parts.some(x=>x.type==='portal'&&x.dest===index)))throw Error('Redirecione os portais para este cenário antes de excluí-lo.');
   const old=index;clear();index=0;
   change(q=>{q.maps.splice(old,1);for(const r of q.maps)for(const x of r.parts)if(x.dest>old)x.dest--});
  });
  projectControls();
  const tools=select(el(bar,'select'),{select:'Selecionar / mover',origin:'Origem',...types},tool);
  tools.setAttribute('aria-label','Ferramenta');
  tools.onchange=()=>{clear();tool=tools.value;refresh()};
  button(bar,'Fechar polígono',finish).disabled=!Object.hasOwn(shapes,tool);
  button(bar,'Cancelar',()=>{clear();refresh()});
  button(bar,'Malha',()=>{s.mesh=!s.mesh;dirty=true;refresh()},s.mesh);
  el(right,'h2','Elementos');
  field(right,'Camadas e pontos',s.sel,idx=>{clear();s.sel=idx;refresh()},{'-1':'Selecione…',...options(m.parts.map((x,i)=>(i+1)+' · '+x.name))});
  if(o){
   const set=(key,v)=>change((q,r)=>r.parts[s.sel][key]=v);
   el(right,'h3',types[o.type]);
   field(right,'Rótulo',o.name,v=>set('name',v));
   if(['deck','slope','stair'].includes(o.type))field(right,'Elevação (m)',o.z,v=>set('z',v),[0,12,.01]);
   if(o.type==='portal')field(right,'Destino',o.dest,v=>set('dest',v),options(p().maps.map(x=>x.name)));
   if(['object','npc'].includes(o.type))field(right,'Interação',o.text,v=>set('text',v));
   if(o.type==='npc')field(right,'Personagem',o.model,v=>set('model',v),baseNames);
   if(['light','fx'].includes(o.type)){
    field(right,'Cor',o.color,v=>set('color',v),null,'color');
    field(right,'Raio (px)',o.radius,v=>set('radius',v),[10,900,1]);
   }
   if(o.type==='layer'){
    upload(right,'Imagem da camada',v=>set('file',v));
    field(right,'Sobre o avatar',o.front,v=>set('front',v),null,'checkbox');
   }
   if(o.type==='sound')upload(right,'Som por toque',v=>set('file',v),'audio/mpeg,audio/wav,audio/ogg');
   const order=pair(right);
   for(const [n,text] of [[-1,'↑ Subir'],[1,'↓ Descer']])button(order,text,()=>{
    const i=s.sel,j=i+n;
    if(!m.parts[j])return;
    s.sel=j;change((_,r)=>{[r.parts[i],r.parts[j]]=[r.parts[j],r.parts[i]]});
   });
   button(right,'Excluir elemento',()=>{const i=s.sel;clear();change((q,r)=>r.parts.splice(i,1))});
  }
  el(right,'small',tool==='select'?'Arraste os vértices ou pontos selecionados. Selecione áreas sobrepostas pela lista.':
   Object.hasOwn(shapes,tool)?'Marque o contorno e feche o polígono. Escadas e rampas sobem em direção ao topo da imagem.':'Toque na posição desejada.');
  button(right,'Verificar geometria',()=>{validate(p());tell('Geometria e percursos válidos.')});
  $('read').textContent='Origem '+m.origin.map(Math.round).join(' · ')+' px   /   '+m.ppm+' px por metro   /   '+m.angle+'°';
 }
 function cropView(src){
  const img=images.get(src);
  if(!img)return;
  const panel=el($('crop'),'details');el(panel,'summary','Recortar imagem');
  const preview=el(panel,'canvas');preview.setAttribute('aria-label','Área do recorte');
  const scale=Math.min(1,520/img.width,460/img.height);
  preview.width=Math.max(1,Math.round(img.width*scale));preview.height=Math.max(1,Math.round(img.height*scale));
  preview.style.cssText='width:100%;height:auto;background:#203342;margin:8px 0';
  const ctx=preview.getContext('2d'),box=[0,0,img.width,img.height],fields=[];
  const draw=()=>{
   const [x,y,w,h]=box;
   ctx.clearRect(0,0,preview.width,preview.height);ctx.drawImage(img,0,0,preview.width,preview.height);
   ctx.strokeStyle='#ffcf68';ctx.lineWidth=2;ctx.strokeRect(x*scale,y*scale,w*scale,h*scale);
  };
  const controls=pair(panel);
  ['X','Y','Recorte L','Recorte A'].forEach((name,i)=>{
   fields.push(field(controls,name,box[i],v=>{box[i]=v;draw()},[i<2?0:1,i%2?img.height:img.width,1]));
  });
  let start;
  const point=e=>{
   const r=preview.getBoundingClientRect();
   return [Math.round((e.clientX-r.left)/r.width*img.width),Math.round((e.clientY-r.top)/r.height*img.height)];
  };
  preview.onpointerdown=e=>{start=point(e);preview.setPointerCapture(e.pointerId)};
  preview.onpointermove=e=>{
   if(!start)return;
   point(e).forEach((v,i)=>{
    v=Math.max(0,Math.min(i?img.height:img.width,v));
    box[i]=Math.min(start[i],v);box[i+2]=Math.abs(v-start[i]);
   });
   fields.forEach((n,i)=>n.value=box[i]);draw();
  };
  preview.onlostpointercapture=()=>start=null;
  draw();
  button(panel,'Aplicar recorte',()=>{
   const [x,y,w,h]=box;
   if(w<8||h<8||x+w>img.width||y+h>img.height)throw Error('O recorte precisa ficar dentro da imagem e ter pelo menos 8 px.');
   const out=document.createElement('canvas');out.width=w;out.height=h;
   out.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h);
   const url=out.toDataURL('image/png');
   change((q,r,a)=>a.views[s.dir]=url,'Vista recortada. Desfazer recupera o original.');
  });
 }
 function sharedVisual(a){
  if(!publisher)return;
  el(right,'h3','Visual da sala');
  el(right,'small','A ficha usará este visual automaticamente para todos na sala. Só as oito vistas, medidas e peças serão enviadas.');
  const box=el(right,'div'),stamp=token;
  const list=button(right,'Listar fichas aprovadas',async()=>{
   list.disabled=true;
   try{
    const rows=await publisher.list();
    if(closed||stamp!==token)return;
    box.replaceChildren();
    if(!rows.length){tell('Nenhuma ficha aprovada.');return}
    const choices=Object.fromEntries(rows.map((row,i)=>[i,row.label]));
    const picker=select(el(box,'select'),choices,'');
    picker.add(new Option('Escolha a ficha','',true,true),0);
    picker.setAttribute('aria-label','Ficha do visual');
    const send=button(box,'Publicar visual na sala',async()=>{
     const row=rows[picker.value];
     if(!row||closed||publishing||stamp!==token||!loaded)return;
     publishing=true;send.disabled=list.disabled=picker.disabled=true;
     try{
      tell('Publicando visual de '+row.label+'…');
      const result=await publisher.publish(row,a,images);
      row.version=result.version;
      if(!closed)tell('Visual publicado para '+row.label+'. A sala será atualizada automaticamente.');
      picker.value='';
     }finally{
      publishing=false;list.disabled=picker.disabled=false;picker.onchange();
     }
    });
    picker.onchange=()=>{
     const row=rows[picker.value];send.disabled=!row;
     send.textContent=row?.version?'Substituir visual na sala':'Publicar visual na sala';
    };
    picker.onchange();
   }finally{list.disabled=false}
  });
 }
 function avatar(){
  const a=p().hero,custom=a.views.some(Boolean);
  const set=(key,v)=>change((q,r,h)=>h[key]=v);
  el(left,'h2','Identidade');
  field(left,'Modelo de referência',a.model,key=>change((q,r,h)=>{
   h.model=key;h.name=models[key].name;h.height=models[key].meters;h.anatomy=key==='morrigan'?'Feminina':'Animal';
  }),baseNames);
  field(left,'Codinome',a.name,v=>set('name',v));
  field(left,'Anatomia',a.anatomy,v=>set('anatomy',v),{...anatomy,[a.anatomy]:a.anatomy});
  field(left,'Espécie',a.species,v=>set('species',v));
  const dim=pair(left);
  for(const [key,label,min,max] of [['height','Altura (m)',.4,4],['width','Largura',.6,1.6],['build','Musculatura',.7,1.4],['legs','Pernas',.25,.66],['head','Cabeça',.12,.45],['pivot','Eixo das pernas',.2,.8]]){
   field(dim,label,a[key],v=>set(key,v),[min,max,.01]).disabled=!custom&&!['height','width'].includes(key);
  }
  el(left,'small','A anatomia e a espécie descrevem a ficha. O recorte ativa os ajustes de segmentação. A altura define a escala no mapa.');
  projectControls();
  const dirs=select(el(bar,'select'),options(directions.map((d,i)=>d+(a.views[i]?' ✓':''))),s.dir);
  dirs.setAttribute('aria-label','Direção');dirs.onchange=()=>{s.dir=+dirs.value;refresh()};
  const pose=select(el(bar,'select'),motions,s.motion);pose.setAttribute('aria-label','Movimento');
  pose.onchange=()=>{s.motion=pose.value;dirty=true};
  if(custom)button(bar,'Guias',()=>{s.guide=!s.guide;refresh()},s.guide);
  el(right,'h2','Arte da ficha');
  el(right,'small','Movimentos automáticos do Dr. Axio. Use corpo inteiro sem fundo, braços junto às laterais, pés na base e pernas separadas. Cada vista é independente. As ausentes usam a primeira disponível, sem espelhamento.');
  upload(right,'Importar vista '+directions[s.dir],src=>change((q,r,h)=>h.views[s.dir]=src));
  if(a.views[s.dir])button(right,'Remover vista',()=>change((q,r,h)=>h.views[s.dir]=''));
  const crop=el(right,'div');crop.id='crop';
  el(right,'h3','Encaixes');
  field(right,'Peça',slot,v=>{slot=v;refresh()},options(slots));
  const g=a.gear[slot],gear=(k,v)=>change((q,r,h)=>h.gear[slot][k]=v);
  upload(right,'Imagem da peça',src=>gear('file',src));
  if(g.file){
   const loc=pair(right);
   for(const [k,n,min,max] of [['x','Horizontal',-1,1],['y','Vertical',-.5,1.5],['size','Tamanho',.05,2]])field(loc,n,g[k],v=>gear(k,v),[min,max,.01]);
   field(right,'À frente',g.front,v=>gear('front',v),null,'checkbox');
   button(right,'Retirar peça',()=>gear('file',''));
  }
  if(custom)el(right,'small','Para testar no mapa, complete as oito vistas, use Exportar JSON e abra Ações → Testar JSON da Fábrica sem ficha ativa. Só você vê o visual.');
  if(a.views.every(Boolean))sharedVisual(a);
  button(right,'Exportar atlas PNG',bake);
  el(right,'small','8 colunas de quadros e 8 linhas de direção, de S a SE. Células de 256 px.');
  $('read').textContent=a.name+'   /   '+a.height+' m   /   '+(custom?a.views.filter(Boolean).length+'/8 vistas'+(!a.views[s.dir]?' · vista provisória':''):'Atlas original · 8 direções');
 }
 function play(){
  el(left,'h2',map().name);el(left,'small','Toque no piso para caminhar. Toque em objetos, personagens e portais para interagir.');
  el(left,'h3',p().hero.name);el(left,'small','Prévia local · sem conexão ao multiplayer.');
  for(const o of map().parts.filter(o=>['portal','object','npc','sound'].includes(o.type)))
   button(right,o.name,()=>walk(o.pts[0],o));
  el(bar,'strong','◇  '+p().name+'  /  '+map().name);
  $('read').textContent='Entrada';
 }
 function walk(dest,action){
  if(!s.player)throw Error('Aguarde a prévia.');
  if(action?.type==='sound'){
   if(!action.file)return;
   sound?.pause();sound=new Audio(action.file);sound.play().catch(()=>tell('Não foi possível tocar este áudio.'));return;
  }
  const path=s.geo.route(s.player.at,dest);
  if(!path){tell('Destino fora do piso ou sem caminho livre.');return}
  s.player.route=path;s.player.action=action;tell('Percurso calculado.');
 }
 function arrive(){
  const o=s.player.action;s.player.action=null;
  if(!o)return;
  if(o.type==='portal'){index=o.dest;refresh();tell('Chegada · '+map().name)}
  else tell(o.name+' · '+(o.text||'Sem texto de interação.'));
 }
 function bake(){
  if(!loaded)throw Error('Aguarde a prévia.');
  validate(p());
  const a=p().hero;
  if(a.views.some(Boolean)&&!a.views.every(Boolean))throw Error('Importe as oito vistas antes de exportar o atlas.');
  const canvas=document.createElement('canvas');canvas.width=canvas.height=2048;
  const ctx=canvas.getContext('2d');
  for(let d=0;d<8;d++)for(let i=0;i<8;i++){
   ctx.save();ctx.beginPath();ctx.rect(i*256,d*256,256,256);ctx.clip();
   const seconds=duration[s.motion]||1;
   fig.draw(ctx,a,images,i*256+128,d*256+224,176,d,s.motion,seconds*i/8,i/8);ctx.restore();
  }
  canvas.toBlob(blob=>{if(!closed&&blob)download(blob,'avatar-'+s.motion+'.png')});
 }
 function refresh(){
  const id=++token,doc=p(),m=map();
  loaded=false;cv.setAttribute('aria-busy','true');sound?.pause();
  s.map=m;s.hero=doc.hero;s.geo=terrain(m);s.player=null;s.art=null;
  for(const k in modes)$(k).setAttribute('aria-pressed',String(k===s.mode));
  $('undo').disabled=!stack.undoable;$('redo').disabled=!stack.redoable;
  const scroll=[left.scrollTop,right.scrollTop];
  for(const n of [left,bar,right])n.replaceChildren();
  const editing=s.mode==='avatar';
  cv.width=editing?900:m.w;cv.height=editing?900:m.h;
  ({world,avatar,play})[s.mode]();left.scrollTop=scroll[0];right.scrollTop=scroll[1];
  attempt(async()=>{
   const keys=new Set(m.parts.filter(o=>o.type==='npc'&&!editing).map(o=>o.model));
   if(s.mode!=='world')keys.add(doc.hero.views.some(Boolean)?reference:doc.hero.model);
   const jobs=[...keys].map(k=>fig.attach(k));
   if(!editing&&!m.image&&!arts.has(m.base))arts.set(m.base,background(m).catch(e=>{arts.delete(m.base);throw e}));
   await Promise.all([...jobs,prepare(doc,images)]);
   const art=editing?null:m.image?images.get(m.image):await arts.get(m.base);
   if(id!==token||closed)return;
   const used=validate(doc,false);
   for(const [src,img] of images)if(!used.has(src)){img.close();images.delete(src)}
   s.art=art;
   if(editing&&doc.hero.views[s.dir])cropView(doc.hero.views[s.dir]);
   if(s.mode==='play')s.player={profile:s.hero,at:m.parts.find(o=>o.type==='start').pts[0],dir:0,route:[],phase:0};
   loaded=true;cv.setAttribute('aria-busy','false');dirty=true;
  })();
 }
 function loop(ms){
  if(closed)return;
  frame=requestAnimationFrame(loop);
  if(!loaded||document.hidden)return;
  const dt=Math.min(.1,(ms-last)/1000);
  if(!dirty&&(ms-last<32||s.mode==='world'&&s.map.climate==='Limpo'&&!s.map.life&&s.map.period!=='Ciclo automático'&&!s.map.parts.some(x=>x.type==='fx')))return;
  last=ms;dirty=false;
  s.unit=Math.max(cv.width/Math.max(cv.clientWidth,1),cv.height/Math.max(cv.clientHeight,1));
  if(s.player?.route.length){
   advance(s.player,s.geo,dt);
   if(!s.player.route.length){arrive();if(!loaded)return}
   $('read').textContent=s.geo.metric(s.player.at).map(n=>n.toFixed(2)).join('  ×  ')+' m   /   Z '+s.geo.elevation(s.player.at).toFixed(2)+' m';
  }
  render(c,s,ms/1000);
 }
 function finish(){
  if(s.pending.length<3)throw Error('Marque pelo menos três vértices.');
  const pts=s.pending;s.pending=[];place(pts);
 }
 function place(pts){
  if(map().parts.length>=128)throw Error('Limite de elementos atingido.');
  const obj=item(tool,pts);
  if(tool==='portal')obj.dest=index===0?1:0;
  const i=tool==='start'?map().parts.findIndex(o=>o.type==='start'):-1;
  s.sel=i<0?map().parts.length:i;tool='select';
  change((q,m)=>m.parts[s.sel]=obj);
 }
 function xy(e){
  const r=cv.getBoundingClientRect(),u=Math.max(cv.width/r.width,cv.height/r.height);
  return [(e.clientX-r.left-r.width/2)*u+cv.width/2,(e.clientY-r.top-r.height/2)*u+cv.height/2].map(Math.round);
 }
 const within=([x,y])=>x>=0&&y>=0&&x<=cv.width&&y<=cv.height;
 cv.onpointerdown=attempt(e=>{
  if(!loaded||!e.isPrimary||s.mode==='avatar')return;
  const q=xy(e);if(!within(q))return;
  const near=p=>Math.hypot(q[0]-p[0],q[1]-p[1])<12*s.unit;
  if(s.mode==='play'){
   const obj=s.map.parts.find(o=>['npc','object','portal','sound'].includes(o.type)&&near(o.pts[0]));
   return walk(obj?.pts[0]||q,obj);
  }
  if(tool==='origin'){tool='select';change((p,m)=>m.origin=q);return}
  if(Object.hasOwn(shapes,tool)){
   if(s.pending.length>2&&near(s.pending[0]))return finish();
   if(s.pending.length>=96)throw Error('Limite de 96 vértices.');
   s.pending.push(q);dirty=true;tell(s.pending.length+' vértices · feche o polígono para aplicar.');return;
  }
  if(tool!=='select')return place([q]);
  let sel=s.sel,i=s.map.parts[sel]?.pts.findIndex(near)??-1;
  if(i<0)sel=s.map.parts.findIndex(o=>{i=o.pts.findIndex(near);return i>=0});
  if(sel===-1){tell('Escolha o elemento pela lista ou toque em um vértice.');return}
  if(sel!==s.sel){s.sel=sel;refresh()}
  gesture={i,sel};s.drag=s.map.parts[sel].pts.slice();cv.setPointerCapture(e.pointerId);
 });
 cv.onpointermove=e=>{
  if(!loaded||s.mode!=='world')return;
  const q=xy(e);if(!within(q))return;
  if(gesture){s.drag[gesture.i]=q;dirty=true}
  $('read').textContent=s.geo.metric(q).map(v=>v.toFixed(2)).join('  ×  ')+' m   /   '+(s.geo.elevation(q)<0?'Fora da malha':'Z '+s.geo.elevation(q).toFixed(2)+' m');
 };
 cv.onpointerup=attempt(()=>{
  if(!gesture)return;
  const pts=s.drag,{sel,i}=gesture;gesture=null;s.drag=null;
  if(pts[i]!==map().parts[sel].pts[i])change((_,m)=>m.parts[sel].pts=pts);
 });
 cv.onpointercancel=()=>{gesture=null;s.drag=null;dirty=true};
 for(const k of Object.keys(modes))$(k).onclick=attempt(()=>{
  if(k==='play')validate(p());
  clear();s.mode=k;refresh();tell(modes[k]+' · '+map().name);
 });
 for(const k of ['undo','redo'])$(k).onclick=()=>{stack[k]();reset();tell(k==='undo'?'Alteração desfeita.':'Alteração refeita.')};
 const versions=async()=>{
  const ids=await db.list();
  const dict=ids.map(id=>[id,id?'Versão '+id:'Rascunho']);
  select($('versions'),Object.fromEntries(dict),ids.at(-1));$('restore').disabled=!ids.length;
 };
 function replace(doc){
  stack.edit(copy=>{for(const key of ['format','name','maps','hero'])copy[key]=doc[key]},'Abrir projeto');index=0;reset();
 }
 $('restore').onclick=attempt(async()=>{
  const doc=await db.get(+$('versions').value);
  await prepare(doc,images);replace(doc);tell('Versão aberta. Desfazer recupera a anterior.');
 });
 $('save').onclick=attempt(async()=>{
  const doc=p();bundle(doc);await db.draft(doc);await versions();$('versions').value='0';tell('Rascunho salvo neste navegador.');
 });
 $('publish').onclick=attempt(async()=>{
  const doc=p();bundle(doc);await prepare(doc,images,true);
  if(doc.hero.views.some(Boolean)&&!doc.hero.views.every(Boolean))throw Error('Complete as oito vistas para publicar. Você já pode salvar o rascunho.');
  if(closed||p()!==doc)return;
  const id=await db.add(doc);await versions();tell('Versão '+id+' publicada localmente. Use Jogar para testar.');
 });
 $('import').onclick=()=>$('source').click();
 $('source').onchange=attempt(async()=>{
  const file=$('source').files[0];$('source').value='';if(!file)return;
  const doc=await unpack(file);
  const staged=new Map();
  try{await prepare(doc,staged)}catch(e){staged.forEach(img=>img.close());throw e}
  if(closed){staged.forEach(img=>img.close());return}
  images.forEach(img=>img.close());images.clear();
  staged.forEach((img,key)=>images.set(key,img));replace(doc);tell('Projeto importado. Salve uma cópia local.');
 });
 $('export').onclick=attempt(()=>download(bundle(p()),'projeto-omega.json'));
 $('restore').disabled=true;
 refresh();tell('Projeto local · salve suas alterações antes de fechar.');
 attempt(async()=>{await versions();if(await db.get(0))tell('Rascunho disponível. Selecione Rascunho e Abrir.')})();
 frame=requestAnimationFrame(loop);
 const resize=new ResizeObserver(()=>{dirty=true});resize.observe(cv);
 return ()=>{closed=true;token++;cancelAnimationFrame(frame);resize.disconnect();sound?.pause();db.close();images.forEach(img=>img.close());images.clear()};
}
