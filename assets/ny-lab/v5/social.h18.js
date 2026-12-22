import {canonical} from '../v3/catalog.h18.js?rev=afaed6b';
import {Crowd,transmitter} from './peers.h18.js?rev=afaed6b';
import {unpack} from '../v17/stream.h18.js?rev=afaed6b';
import {models} from '../v3/avatar.h18.js?rev=afaed6b';
const modes={fala:'Fala',pensamento:'Pensamento',acao:'Ação',off:'Off'};
const portraits=new Map();
export function portrait(key,cv,full=false){
 key=canonical(key);
 if(typeof key!=='string'||!Object.hasOwn(models,key))return;
 if(!portraits.has(key))portraits.set(key,(async()=>{
  const {default:a}=await import('../v3/'+key+'.js');
  const [sheet,x,y,w,h]=a.clips.idle[1][0][0];
  const img=new Image();img.src=new URL('../v3/'+key+'-'+sheet+'.webp',import.meta.url);
  await img.decode();
  return {img,x,y,w,h};
 })());
 cv.dataset.key=key;
 portraits.get(key).then(({img,x,y,w,h})=>{
  if(cv.dataset.key!==key)return;
  if(full){
   const ctx=cv.getContext('2d'),k=Math.min(cv.width/w,cv.height/h);
   ctx.clearRect(0,0,cv.width,cv.height);
   ctx.drawImage(img,x,y,w,h,(cv.width-w*k)/2,(cv.height-h*k)/2,w*k,h*k);
   return;
  }
  const size=Math.min(w,h*.48);
  cv.getContext('2d').clearRect(0,0,64,64);
  cv.getContext('2d').drawImage(img,x+(w-size)/2,y,size,size,0,0,64,64);
 }).catch(()=>portraits.delete(key));
}
function line(m,moderate){
 const el=document.createElement('div');el.className='ny-line '+m.mode;
 const cv=document.createElement('canvas');cv.width=cv.height=64;portrait(m.avatar,cv);
 const content=document.createElement('div'),name=document.createElement('b'),body=document.createElement('span');
 const author=m.codename||'Ensaio · '+models[m.avatar].name;
 name.textContent=author+' · '+(m.technique?'Técnica':modes[m.mode]);
 body.textContent=m.body;
 if(m.style&1)body.style.fontWeight='bold';
 if(m.style&2)body.style.fontStyle='italic';
 content.append(name,body);el.append(cv,content);
 if(moderate){
  const b=document.createElement('button');b.textContent='×';b.title='Remover da sala';
  b.setAttribute('aria-label','Remover mensagem');b.onclick=()=>{
   if(b.textContent==='Remover?')moderate(m.id);
   else{b.textContent='Remover?';setTimeout(()=>b.textContent='×',3000)}
  };el.append(b);
 }
 el.dataset.id=m.id;
 return el;
}
export function social($,getActor,stopKeys,deferEntry=false){
 const form=$('#talk'),input=$('#words'),drawer=$('#conversation'),log=$('#lines'),status=$('#connection');
 const stage=$('#balloons'),crowd=new Crowd(),history=new Map(),tombstones=new Set();
 let scope='free',moderate=false,onScene,onHub,onOutfits;
 const freeLog=new Map();
 let hub;
 let port,area=deferEntry?null:0,peers=[],online=false,style=0,more=false,force=false;
 const queue=[],visible=[],pool=[];
 let page=null,earlier=false,latency=0;
 function recent(){page=null;earlier=false}
 const send=(type,data)=>port?.postMessage({area,scope,type,data});
 const transmit=transmitter(p=>send('motion',p));
 function state(text){
  status.textContent=text;online=text.startsWith('Online');$('#submitChat').disabled=!online;
  if(!online){
   onScene?.(null);hub=null;onOutfits?.(null);onHub?.(null);
   // Do not keep a prior room's messages on screen after a lost grant.
   peers=[];crowd.retain([]);clearBalloons();pool.length=0;
   recent();history.clear();tombstones.clear();more=false;
   clearTimeout(renderTimer);renderTimer=0;log.replaceChildren();
  }
 }
 function clearBalloons(){
  queue.length=0;
  for(const el of visible){el.remove();pool.push(el)}
  visible.length=0;
 }
 function room(id,key='free',canModerate=false){
  if(id===area&&key===scope&&online){
   moderate=canModerate;log.replaceChildren();render();return;
  }
  scope=key;moderate=canModerate;
  area=id;force=true;input.value='';$('#length').textContent='0 / 200';drawer.hidden=true;
  $('#feedback').textContent='';state('Conectando…');send('room');
 }
 function render(older=false){
  if(drawer.hidden||log.hidden)return;
  const prev=log.scrollHeight,top=log.scrollTop;
  const pinned=prev-log.clientHeight-top<24;
  const nodes=new Map([...log.querySelectorAll('.ny-line')].map(el=>[Number(el.dataset.id),el]));
  const rows=page||Array.from(history.values()).sort((a,b)=>a.id-b.id);
  const out=document.createDocumentFragment();
  if(page){
   const back=document.createElement('button');back.textContent='Ir às recentes';
   back.onclick=()=>{recent();render();log.scrollTop=log.scrollHeight};out.append(back);
  }
  if((page?earlier:more)&&rows.length){
   const b=document.createElement('button');b.textContent='Ver anteriores';
   b.onclick=()=>send('history',{before:rows[0].id});out.append(b);
  }
  for(const m of rows)out.append(nodes.get(m.id)||line(m,moderate?id=>send('remove',{id}):null));
  log.replaceChildren(out);
  log.scrollTop=older?log.scrollHeight:pinned?log.scrollHeight:top;
 }
 function record(m,bubble){
  if(Number.isSafeInteger(m?.removed)){
   tombstones.add(m.removed);history.delete(m.removed);
   if(scope==='free')freeLog.delete(m.removed);
   if(tombstones.size>240)tombstones.delete(tombstones.values().next().value);
   if(page)page=page.filter(row=>row.id!==m.removed);
   const i=visible.findIndex(e=>Number(e.dataset.id)===m.removed);
   if(i!==-1){const [el]=visible.splice(i,1);el.remove();pool.push(el)}
   return;
  }
  if(m&&canonical(m.avatar)!==m.avatar)m={...m,avatar:canonical(m.avatar)};
  if(!Number.isSafeInteger(m?.id)||tombstones.has(m.id)||history.has(m.id)||
    !Object.hasOwn(models,m.avatar)||!Object.hasOwn(modes,m.mode)||typeof m.body!=='string'||[...m.body].length>200)return;
  history.set(m.id,m);
  if(scope==='free')freeLog.set(m.id,m);
  if(bubble&&!document.hidden){
   queue.push([m.id,performance.now()]);
   if(queue.length>12)queue.shift();
  }
 }
 function flush(){
  if(scope!=='free'&&history.size>120){
   const ids=[...history.keys()].sort((a,b)=>a-b);
   for(const id of ids.slice(0,-120))history.delete(id);
   more=true;
  }
  if(!drawer.hidden&&!log.hidden&&!renderTimer)
   renderTimer=setTimeout(()=>{renderTimer=0;render()},110);
 }
 function batch(d){
  latency=d.rtt;
  if(d.hub){hub=d.hub;onOutfits?.(hub);onHub?.(hub,scope)}
  if(d.scene||d.sceneAck)onScene?.(d.scene,d.sceneAck,d.rtt);
  if(d.first){
   recent();history.clear();clearBalloons();tombstones.clear();
   if(scope==='free')for(const [id,row] of freeLog)history.set(id,row);
   more=scope!=='free'&&d.events.length===60;force=true;
  }
  if(d.first||peers.length!==d.peers.length||peers.some((id,i)=>id!==d.peers[i])){
   const existing=new Set(peers);
   force=force||d.peers.some(id=>!existing.has(id));
   peers=d.peers;crowd.retain(peers);state('Online · '+(peers.length+1));
  }
  const now=performance.now();
  for(const [seat,tuple] of d.updates){
   // A late correction just beyond a corner may need the next snapshot.
   if(crowd.receive(seat,unpack(tuple),now,getActor())===false)send('retrySeat',{id:seat,seq:tuple[0]});
  }
  for(const row of d.events)record(row,!d.first);
  if(d.first||d.events.length)flush();
 }
 let renderTimer;
 function receive({data:m}){
  if(m.area!==area||m.scope!==scope)return;
  const d=m.data;
  switch(m.type){
   case 'status':state(d);return;
   case 'sceneBusy':onScene?.(undefined,'busy');return;
   case 'batch':batch(d);return;
   case 'older':
    if(!d.length){
     if(page)earlier=false;else more=false;
    }else{
     page=d.filter(row=>!tombstones.has(row.id));earlier=d.length===60;
    }
    render(true);return;
   case 'sent':if(d.body===input.value.trim()){input.value='';input.oninput()}$('#feedback').textContent='';break;
   case 'event':break;
   case 'error':$('#feedback').textContent=d.error==='stale'?'Ficha alterada. Reabra Ficha e poderes.':d.error==='paused'?'Aguarde o mestre retomar a sessão.':d.error==='slow'?'Aguarde um instante antes de enviar.':'Não foi possível concluir.';return;
   default:return;
  }
  record(d,true);
  flush();
 }
 const attach=e=>{
  if(e.source!==parent||e.data!=='ny5:port'||!e.ports[0]||port)return;
  port=e.ports[0];port.onmessage=receive;
  if(area!==null)send('room');
  removeEventListener('message',attach);
 };
 addEventListener('message',attach);
 function toggle(){
  drawer.hidden=!drawer.hidden;
  if(!drawer.hidden){stopKeys();log.hidden=false;render();log.scrollTop=log.scrollHeight}
  else{input.blur();recent();log.replaceChildren()}
 }
 $('#chatButton').onclick=toggle;$('#hideChat').onclick=toggle;
 $('#history').onclick=()=>{recent();render();log.scrollTop=log.scrollHeight};
 form.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')input.blur()};
 input.onfocus=stopKeys;
 drawer.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')toggle()};
 for(const b of form.querySelectorAll('[data-bit]'))b.onclick=()=>{
  style^=Number(b.dataset.bit);b.setAttribute('aria-pressed',String(!!(style&Number(b.dataset.bit))));input.focus();
 };
 input.oninput=()=>{$('#feedback').textContent='';$('#length').textContent=[...input.value].length+' / 200'};
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#submitChat').click()}};
 $('#submitChat').onclick=e=>{
  e.preventDefault();
  const body=input.value.trim(),a=getActor();
  if(!online||!body||!a)return;
  if([...body].length>200){$('#feedback').textContent='Limite de 200 caracteres.';return}
  send('say',{body,mode:$('#speech').value,avatar:a.model.key,style});
 };
 let last=0,slow=0;
 setInterval(()=>{
  if(document.hidden||(!visible.length&&!queue.length))return;
  const now=performance.now(),cap=slow>3||innerHeight<470?1:innerWidth<640?2:4;
  while(visible.length&&(visible[0].until<now||visible.length>cap)){
   const el=visible.shift();el.remove();pool.push(el);
  }
  if(visible.length>=cap||!queue.length||now-last<620)return;
  let m;
  while(queue.length&&!m){
   const [id,received]=queue.shift();
   if(now-received<8000)m=history.get(id);
  }
  if(!m)return;
  const el=pool.pop()||document.createElement('div');
  el.className='ny-slot';el.dataset.id=m.id;el.dataset.peer=m.peer;el.style.visibility='hidden';el.replaceChildren(line(m));
  stage.append(el);visible.push(el);last=now;el.until=now+Math.min(8400,3800+m.body.length*24);
 },160);
 return {room,crowd,active:()=>crowd.active,
  listenHub(fn){onHub=fn},
  listenOutfits(fn){onOutfits=fn},
  anchor(locate){
   const boxes=[];
   for(let i=visible.length-1;i>=0;i--){
    const el=visible[i],seat=hub?.roster.find(p=>p.peer===el.dataset.peer)?.seat;
    const a=seat&&locate(seat===hub.self?0:seat);
    if(!a||a.x<0||a.x>innerWidth||a.y<0||a.y>innerHeight){el.style.visibility='hidden';continue}
    const w=el.offsetWidth,h=el.offsetHeight,x=Math.max(6,Math.min(innerWidth-w-6,a.x-w/2));
    let y=a.y-h-13;
    for(const b of boxes)if(x<b.x+b.w+6&&x+w+6>b.x&&y+h>b.y-8&&y<b.y+b.h+8)y=b.y-h-9;
    el.style.visibility=y<3?'hidden':'visible';
    el.style.left=Math.round(x)+'px';el.style.top=Math.round(y)+'px';
    el.style.setProperty('--tip',Math.max(19,Math.min(w-22,a.x-x))+'px');
    boxes.push({x,y,w,h});
   }
  },
  listenScene(fn){onScene=fn},
  publish(kind,value){
   if(!online||!moderate||scope.startsWith('team:'))return false;
   send('publish',{kind,value});return true;
  },
  metrics:()=>online?(peers.length+1)+' online · '+latency+' ms de rede':'Sem sincronização',
  step(hero,actor,now,dt){
   slow=Math.max(0,Math.min(9,slow+(dt>.047?1:-.24)));
   if(online){transmit(hero,actor,now,peers.length+1,force);force=false}
   return crowd.update(now,dt);
  }};
}
