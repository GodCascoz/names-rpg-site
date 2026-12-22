import {portrait} from '../v5/social.h18.js?rev=afaed6b';
import {models} from '../v3/avatar.h18.js?rev=afaed6b';
import {movable} from '../v6/drag.h18.js?rev=84d0e7d';

function el(parent,tag,text,css){
 const n=document.createElement(tag);if(text!=null)n.textContent=text;
 if(css)n.className=css;parent.append(n);return n;
}
const reasons={offline:'Conecte-se à sala.',slow:'Aguarde um instante.',stale:'A proposta mudou ou expirou.',denied:'Não foi possível concluir. Confira o acesso e os itens selecionados.'};
export function hubUI($,{chat,modes,characters,hero,stop,say,locate,actor,studio}){
 const pop=$('#residentMenu'),choices=$('#choices18'),phone=$('#mobile18'),main=$('#screen18'),notice=$('#notice18');
 const quick=$('#quick18'),alert=$('#alert18'),keep=$('#keep18'),record=keep.querySelector('input');
 for(const [panel,grip] of [[pop,'.handle'],[phone,'.handle'],[$('#sky'),'h2'],[$('#fx'),'h2'],[$('#modes'),'h2'],[$('#dossier'),'.sheetTop']]){
  movable(panel,panel.querySelector(grip));
 }
 let data=null,version=0,which='',selected=0,scope='',signature='',lastDM=null,seenWhisper=0,duets=[];
 const rpc=(op,item={})=>modes.request('hub',{...item,op});
 const person=id=>data?.roster.find(p=>p.seat===id);
 const hideMenu=()=>{pop.hidden=true;selected=0};
 function close(){phone.hidden=true;version++;which='';updateThread=null;main.replaceChildren();notice.textContent=''}
 pop.querySelector('button').onclick=hideMenu;phone.querySelector('button').onclick=close;
 for(const box of [phone,pop])box.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')(box===phone?close:hideMenu)()};
 function open(title,key=''){
  stop();hideMenu();phone.hidden=false;phone.querySelector('strong').textContent=title;
  which=key;main.replaceChildren();main.scrollTop=0;notice.textContent='';return ++version;
 }
 const fail=e=>{const text=reasons[e.message]||'Não foi possível concluir. Tente novamente.';if(phone.hidden)say(text,4000);else notice.textContent=text};
 function btn(parent,label,fn,primary=false){
  const b=el(parent,'button',label,primary?'main18':'');b.type='button';b.setAttribute('aria-label',label);
  b.onclick=async()=>{if(b.disabled)return;b.disabled=true;
   try{await fn()}catch(e){fail(e)}finally{b.disabled=false}
  };return b;
 }
 const row=()=>el(main,'div',null,'row18');
 const heading=t=>el(main,'h4',t);
 const desc=t=>el(main,'p',t);
 const done=t=>{if(phone.hidden)say(t,3200);else notice.textContent=t};
 function menu(id,box){
  if(!data&&id){say('Aguardando a identificação do jogador.');return}
  const p=person(id);
  if(id&&!p){say('Aguardando a identificação do jogador.');return}
  choices.replaceChildren();selected=id;
  pop.querySelector('strong').textContent=p?.name||characters.active?.label||actor().model.name;
  const option=(label,fn)=>btn(choices,label,()=>{hideMenu();return fn()});
  if(!id){
   option('Efeitos',()=>actions(false));
   option('VFX',()=>{if(modes.directing)$('#fxButton').click();else actions(false,true)});
   option('Emotes',()=>actions(true));
   option('Inventário',()=>inventory());
   option("Van Dyne’s",closet);
   option('Ficha',()=>characters.open());
  }else{
   const bond=data.friends.find(f=>f.handle===p.handle);
   if(bond?.accepted)option('Conversar',()=>messages(bond));
   else if(bond)option(bond.mine?'Convite enviado':'Responder amizade',friends);
   else option('Solicitar amizade',async()=>{await rpc('friend',{seat:id});done('Solicitação de amizade enviada.')});
   option('Sussurrar',()=>whispers(p));
   option('Negociar',()=>inventory(p));
   option('VFX compartilhado',async()=>{await rpc('duet',{seat:id});done('Pedido enviado. O efeito começa após o aceite.')});
   option('Ver ficha',()=>profile(p));
  }
  pop.hidden=false;pop.dispatchEvent(new Event('reanchor'));
  pop.style.left=Math.max(5,Math.min(innerWidth-pop.offsetWidth-5,box.x-pop.offsetWidth/2))+'px';
  pop.style.top=Math.max(5,Math.min(innerHeight-pop.offsetHeight-6,box.y-pop.offsetHeight-12))+'px';
 }
 function actions(emotes,vfx=false){
  open(emotes?'Emotes':vfx?'VFX pessoal':'Efeitos');
  const actions=emotes?['wave','surprise','hero','sit','lie','rise']:vfx?['aura','cast']:['aura','run','flight','cast'];
  for(const key of actions){
   const target=$('[data-act="'+key+'"]');
   const b=btn(main,target.textContent+(target.getAttribute('aria-pressed')==='true'?' ✓':''),()=>{close();target.click()});
   b.disabled=target.disabled;
  }
  if(vfx)desc('Os efeitos de cenário ficam com a direção. Para um VFX em dupla, toque em outro jogador.');
 }
 function closet(){
  open('Van Dyne’s');heading('Visuais do personagem');
  if(characters.active){
   desc(characters.active.label+' · '+models[characters.active.model].name);
   btn(main,'Escolher visual da ficha',()=>{close();characters.open();},true);
  }else{
   for(const [key,model] of Object.entries(models)){
    const r=row(),cv=el(r,'canvas');cv.width=150;cv.height=200;portrait(key,cv,true);
    r.style.display='flow-root';el(r,'h3',model.name);
    btn(r,'Experimentar',()=>{close();$('#model').value=key;$('#model').dispatchEvent(new Event('change'))});
   }
  }
 }
 async function profile(p){
  const v=open('Ficha de personagem');
  const f=await rpc('profile',{seat:p.seat});if(v!==version)return;
  const key=chat.crowd.people.get(p.seat)?.key;
  if(key){const cv=el(main,'canvas');cv.width=150;cv.height=200;portrait(key,cv,true)}
  el(main,'h3',f.name||p.name);
  if(f.demo){desc('Em ensaio · nenhuma ficha aprovada em uso.');return}
  desc([f.species,f.faction,f.age&&f.age+' anos'].filter(Boolean).join(' · '));
  if(f.story){heading('História');desc(f.story)}
  for(const item of f.abilities){const details=el(main,'details',null,'row18');el(details,'summary',item.name);el(details,'p',item.description)}
 }
 function compose(label,send){
  const form=el(main,'form'),input=el(form,'input');input.placeholder=label;input.maxLength=200;input.required=true;
  input.setAttribute('aria-label',label);
  const b=btn(form,'Enviar',async()=>{
   const text=input.value.trim();if(!text)return;
   await send(text);if(input.value.trim()===text)input.value='';
  },true);
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();b.click()}};
  form.onsubmit=e=>{e.preventDefault();b.click()};input.focus({preventScroll:true});
 }
 function thread(list,root){
  root.replaceChildren();
  for(const m of list){
   const r=el(root,'div',null,'row18'+(m.mine?' mine18':''));
   el(r,'strong',m.name);el(r,'p',m.text);
  }
  root.scrollTop=root.scrollHeight;
 }
 let updateThread;
 function whispers(p){
  open('Sussurros','whisper');
  desc('Visíveis para remetente, destinatário e administração. Não entram nas memórias.');
  const list=el(main,'div',null,'thread18');
  updateThread=()=>{
   const rows=data?.whispers||[];
   seenWhisper=rows.at(-1)?.id||0;
   thread(rows.map(w=>({mine:w.mine,name:w.sender+' → '+w.recipient,text:w.body})),list);
  };
  updateThread();
  if(p)compose('Sussurrar para '+p.name,async text=>{
   await rpc('whisper',{seat:p.seat,text});done('Sussurro enviado.');
  });
  else{
   heading('Pessoas nesta sala');
   for(const user of data?.roster||[])if(user.seat!==data.self)btn(main,user.name,()=>whispers(user));
  }
 }
 async function messages(f){
  const v=open(f.name,'dm'),list=el(main,'div',null,'thread18');
  const load=async text=>{
   const result=await rpc(text?'dm':'messages',{handle:f.handle,text});
   if(v!==version)return;
   if(!Array.isArray(result.messages)){
    if(text)return load();
    throw Error('denied');
   }
   thread(result.messages.map(m=>({name:m.minha?'Você':f.name,text:m.corpo,mine:m.minha})),list);
  };
  updateThread=()=>load().catch(fail);compose('Mensagem para '+f.name,load);await load();
 }
 function friends(){
  open('Amigos online','friends');
  const list=data?.friends||[],online=list.filter(f=>f.accepted&&f.online);
  heading('Online · '+online.length);
  if(!online.length)desc('Nenhum amigo conectado.');
  for(const f of online)btn(main,f.name,()=>messages(f),true);
  heading('Convites e amigos offline');
  for(const f of list.filter(f=>!f.accepted||!f.online)){
   const r=row();el(r,'p',f.name);
   if(f.accepted)btn(r,'Conversar',()=>messages(f));
   else if(f.mine)el(r,'span','Convite enviado');
   else for(const [op,label] of [['accept','Aceitar'],['decline','Recusar']])
    btn(r,label,async()=>{await rpc(op,{handle:f.handle});r.remove();done('Convite atualizado.')});
  }
 }
 function phoneHome(){
  open('Celular','home');
  heading('Conversas');
  btn(main,'Amigos',friends);btn(main,'Sussurros',()=>whispers());
  btn(main,'Negociações',()=>inventory());
  for(const f of data?.friends||[])if(f.accepted)btn(main,f.name,()=>messages(f));
  heading('VFX social');
  const requests=(data?.duets||[]).filter(d=>[d.a,d.b].includes(data.self));
  if(!requests.length)desc('Nenhum pedido em andamento.');
  for(const d of requests){
   const r=row(),mine=d.a===data.self;
   el(r,'p',(person(mine?d.b:d.a)?.name||'Jogador')+' · '+(d.live?'Vínculo ativo':mine?'Aguardando aceite':'Convidou você para um VFX'));
   if(!d.live&&!mine)btn(r,'Ativar',async()=>{await rpc('joinFx',{id:d.id});r.remove();done('Vínculo ativado por 15 segundos.')},true);
   btn(r,d.live?'Encerrar':mine?'Cancelar':'Recusar',async()=>{await rpc('rejectFx',{id:d.id});r.remove()});
  }
 }
 async function inventory(p){
  const v=open(p?'Negociar · '+p.name:'Inventário','inventory');
  const inv=await rpc('inventory',p?{seat:p.seat}:{});if(version!==v)return;
  function choose(box,items,caption){
   const field=el(box,'label',caption),select=el(field,'select');
   for(const it of items)select.add(new Option(it.label,it.id));
   return select;
  }
  async function trade(op,args){
   await rpc(op,args);if(v!==version)return;
   await inventory(p);done('Negociação atualizada.');
  }
  heading('Figurinhas · '+inv.cards.length);
  if(p&&inv.cards.length){
   const card=choose(main,inv.cards,'Sua oferta ');
   btn(main,'Oferecer figurinha',()=>trade('card',{seat:p.seat,action:'oferecer',card:+card.value}),true);
  }else desc(inv.cards.map(c=>c.label).join(' · ')||'Nenhuma figurinha disponível.');
  const mine=inv.goods.filter(g=>g.mine),theirs=inv.goods.filter(g=>!g.mine);
  heading('Itens transferíveis · '+mine.length);
  desc(mine.map(g=>g.label).join(' · ')||'Sem itens negociáveis.');
  if(p&&mine.length&&theirs.length){
   const a=choose(main,mine,'Oferecer '),b=choose(main,theirs,'Receber ');
   btn(main,'Propor troca de itens',()=>trade('offer',{seat:p.seat,give:a.value,want:b.value}),true);
  }else if(p&&!theirs.length)desc('Este jogador não tem itens transferíveis.');
  heading('Propostas');
  if(!inv.deals.length&&!inv.offers.length)desc('Sem negociações pendentes.');
  for(const t of [...inv.deals,...inv.offers]){
   const r=row();el(r,'strong',t.name);
   el(r,'p',(t.mine?'Você oferece ':'Você recebe ')+t.give+(t.want?' por '+t.want:''));
   const card=(action,c)=>trade('card',{action,id:t.id,card:c});
   if(t.status){
    if(!t.mine&&!t.want&&inv.cards.length){
     const answer=choose(r,inv.cards,'Contraproposta ');
     btn(r,'Responder',()=>card('responder',+answer.value));
    }
    if(t.mine&&t.want)btn(r,'Confirmar troca',()=>card('confirmar'),true);
    btn(r,t.mine?'Cancelar':'Recusar',()=>card(t.mine?'cancelar':'recusar'));
   }else{
    if(!t.mine)btn(r,'Aceitar troca',()=>trade('exchange',{id:t.id}),true);
    btn(r,t.mine?'Cancelar':'Recusar',()=>trade('cancel',{id:t.id}));
   }
  }
 }
 $('#friends18').onclick=friends;$('#phone18').onclick=phoneHome;
 record.onchange=async()=>{
  const value=record.checked;record.disabled=true;
  try{
   const res=await rpc('memory',{on:value});record.checked=res.saving;
   say(res.saving?'Salvando novas mensagens desta sessão.':'Salvamento interrompido.',3000);
  }catch(e){record.checked=!value;fail(e)}finally{record.disabled=false}
 };
 chat.listenHub((next,key)=>{
  const first=!data;
  data=next;
  if(!data){
   close();hideMenu();quick.replaceChildren();alert.hidden=keep.hidden=true;signature='';duets=[];seenWhisper=0;return;
  }
  scope=key;keep.hidden=!scope.startsWith('session:');
  if(!record.disabled)record.checked=!!data.saving;
  const sig=JSON.stringify(data.friends);
  if(sig!==signature){
   signature=sig;quick.replaceChildren();
   for(const f of data.friends)if(f.accepted&&f.online)btn(quick,f.name,()=>messages(f));
   if(which==='friends')friends();
  }
  if(selected&&!person(selected))hideMenu();
  duets=data.duets.filter(d=>d.live).map(d=>({...d,end:performance.now()+d.ms}));
  const request=data.duets.some(d=>!d.live&&d.b===data.self);
  const invite=data.friends.some(f=>!f.accepted&&!f.mine);
  const incoming=data.whispers.at(-1);
  const dm=!first&&data.latest&&data.latest!==lastDM;
  if((which==='whisper'&&incoming&&incoming.id!==seenWhisper)||(which==='dm'&&dm))updateThread?.();
  const whisper=incoming&&!incoming.mine&&incoming.id>seenWhisper;
  lastDM=data.latest;
  const alertText=request?'VFX · Responder convite':invite?'Solicitação de amizade':whisper?'Novo sussurro':
   data.trades?'Negociação pendente':dm?'Mensagem de amigo':'';
  alert.hidden=!alertText;alert.textContent=alertText;
  alert.onclick=()=>{alert.hidden=true;if(request)phoneHome();else if(invite)friends();else if(whisper)whispers();else if(data.trades)inventory().catch(fail);else phoneHome()};
 });
 function draw(c,t){
  if(!duets.length||!data)return;
  const reduced=$('#still').checked||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scale=devicePixelRatio>2?2:devicePixelRatio;
  c.save();c.setTransform(scale,0,0,scale,0,0);
  for(const d of duets){
   if(d.end<t)continue;
   const a=locate(d.a===data.self?0:d.a),b=locate(d.b===data.self?0:d.b);if(!a||!b)continue;
   const u=(a.y+a.bottom)/2,v=(b.y+b.bottom)/2;
   const g=c.createLinearGradient(a.x,u,b.x,v);g.addColorStop(0,'#99fff6');g.addColorStop(.5,'#ffedbf');g.addColorStop(1,'#e5a1ff');
   c.strokeStyle=g;c.fillStyle=g;c.shadowColor='#59e4fd';c.shadowBlur=8;
   for(let j=0;j<2;j++){
    c.lineWidth=j?1:2;c.beginPath();
    for(let k=0;k<=40;k++){
     const f=k/40,x=a.x+(b.x-a.x)*f,y=u+(v-u)*f-Math.sin(f*Math.PI)*(42+12*Math.sin((reduced?0:t*.004)+f*7+j*Math.PI));
     c.lineTo(x,y);
     if(k%10===5)c.fillRect(x-2,y-2,4,4);
    }
    c.stroke();
   }
  }
  c.restore();
 }
 return {menu,hideMenu,draw};
}
