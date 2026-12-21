import {labels,district,el,button,board,scene,invitations} from './board.js';

const warnings={stale:'A sessão mudou. Atualize antes de salvar.',team:'Selecione nove jogadores distintos da sua afiliação.',
 exists:'Você já tem uma equipe ativa.',invalid:'Revise os campos da cena.',denied:'Acesso indisponível. Atualize o menu.',
 network:'Não foi possível consultar o servidor.',map:'Cenário indisponível. A entrada não foi concluída.'};

// The authenticated parent owns the Supabase client. The sandbox only gets a
// narrow RPC port. Each selection is checked again just before joining.
function channel(onReady,revoke){
 let port,seq=0;
 const requests=new Map();
 function attach(e){
  if(e.source!==parent||e.data?.type!=='ny15:control'||!e.ports[0]||port)return;
  removeEventListener('message',attach);port=e.ports[0];
  port.onmessage=({data:m})=>m.type==='revoked'?revoke():requests.get(m.seq)?.(m.result);
  onReady(e.data.role);
 }
 addEventListener('message',attach);
 return (op,item={})=>new Promise((resolve,reject)=>{
  if(!port)return reject(Error('network'));
  const id=++seq,timeout=setTimeout(()=>{requests.delete(id);reject(Error('network'))},10500);
  requests.set(id,result=>{
   clearTimeout(timeout);requests.delete(id);
   if(result.error)reject(Error(result.error));else resolve(result);
  });
  port.postMessage({seq:id,op,item});
 });
}

export function gameModes($,{fx,beforeOpen,location,relocate,resume,halt,characters}){
 const dialog=$('#modes'),root=$('#modeContent'),problem=$('#modeProblem'),back=$('#modeBack'),toggle=$('#modeButton');
 const proceed=$('#resumeMode'),heading=$('#modeTitle'),sky=$('#skyButton'),vfx=$('#fxButton');
 let role,active=null,data=null,tab='home',busy=false,timer,started=false,returnArea=0;
 let lastCue=0,oldSky=null,refreshing=false,epoch=0;
 const free={id:'free',kind:'free',title:'Modo Livre'};
 const team=t=>({...t,kind:'team',title:'Base · '+t.title,config:{start:7}});
 const privileged=()=>role==='admin'||role==='alpha';
 const leader=()=>role==='admin'||(role==='alpha'&&active?.lead);
 const isSession=()=>active&&active.kind!=='free'&&active.kind!=='team';
 const ownSessions=()=>data?.sessions.filter(s=>s.enrolled)||[];
 const accepted=()=>data?.teams.filter(t=>t.answer==='accepted')||[];
 const api=channel(access=>{role=access;refresh()},()=>characters().revoke());
 function updateBar(){
  const canDirect=leader()&&active?.kind!=='team';
  $('#toggle').disabled=active?.status==='paused';
  sky.hidden=vfx.hidden=!canDirect;
  $('#mesh').hidden=role!=='admin';
  $('#districts').hidden=active?.kind!=='free';
  $('#pauseNote').hidden=active?.status!=='paused';
  document.body.toggleAttribute('data-paused',active?.status==='paused');
  const call=ownSessions().length||data?.teams.some(t=>t.answer==='pending');
  toggle.classList.toggle('hasCall',!!call);
  toggle.title='Modo de jogo (G)'+(call?' · Convite ou sessão disponível':'');
  toggle.dataset.kind=active?.kind==='event'?'event':isSession()?'chapter':'free';
  $('#modeKicker').textContent='Nova York · '+({admin:'Ômega',alpha:'Alfa',sigma:'Sigma',player:'Jogador'}[role]||'Conectando');
 }
 function page(id,title){
  tab=id;root.replaceChildren();problem.textContent='';heading.textContent=title;
  back.hidden=id==='home';proceed.hidden=!active;dialog.scrollTop=0;
 }
 function home(){
  page('home','Modo de jogo');updateBar();
  if(active)el(root,'p',labels[active.kind]+(active.kind==='free'?'':' · '+active.title),'tag');
  const list=el(root,'div',null,'choices');
  function card(name,desc,color,fn){
   const b=button(list,'',fn);b.style.setProperty('--tone',color);
   el(b,'strong',name);el(b,'span',desc);
  }
  if(role)card('Modo Livre','Viaje, descubra pistas e interaja com a cidade.','#96e8d5',()=>run(()=>join(free)));
  const sessions=ownSessions();
  if(sessions.length)card('Sessão',sessions.length===1?labels[sessions[0].kind]+' · '+sessions[0].title:'Escolha uma sessão em andamento.','#f6c16f',
   ()=>sessions.length===1?select(sessions[0]):choose('Sessão',sessions));
  const teams=accepted().map(team);
  if(teams.length)card('Equipe',teams.length===1?teams[0].title:'Escolha uma reunião sem mestre.','#bca3ff',
   ()=>teams.length===1?select(teams[0]):choose('Equipe',teams));
  const tools=el(root,'div',null,'tools');
  if(data){
   button(tools,'Ficha e poderes',()=>characters().open());
   const pending=data.teams.filter(t=>t.answer==='pending').length;
   button(tools,'Convites'+(pending?' ('+pending+')':''),()=>run(showInvites));
   if(privileged())button(tools,'Painel do Mestre',()=>run(showBoard));
  }
  button(tools,'Atualizar',()=>refresh());
  if(!role)el(root,'p','Aguardando a conexão autenticada…');
  if(active?.kind!=='free'&&active)el(root,'p','Escolha Modo Livre para sair do grupo e voltar à exploração.','note');
 }
 function choose(name,items){
  page('pick',name);
  const box=el(root,'div',null,'cardlist');
  for(const item of items)button(box,item.title+' · '+(item.name||labels[item.kind]),()=>select(item));
 }
 function select(item,asMaster=false){
  run(async()=>{
   adopt(await api('list'));
   const fresh=item.kind==='team'?accepted().map(team).find(t=>t.id===item.id):
    data.sessions.find(s=>s.id===item.id&&(asMaster?s.lead:s.enrolled));
   if(!fresh){home();throw Error('denied')}
   await join(fresh);
  });
 }
 async function showInvites(){
  adopt(await api('list'));
  const {members}=await api('candidates');
  page('invite','Convites e reuniões');
  invitations(root,data,members,(op,item)=>run(async()=>{
   adopt(await api(op,item));home();
   problem.textContent=op==='invite'?'Nove convites enviados. A base está disponível em Equipe.':'Atualizado.';
  }));
 }
 async function showBoard(id){
  const records=await api('board');
  function edit(a,masters){
   page('edit',a.title);
   scene(root,a,masters,role==='admin',{
    enter:()=>select(a,true),refresh:()=>run(()=>showBoard(a.id)),
    write:(op,patch={})=>run(async()=>{
     adopt(await api(op,{...patch,id:a.id,revision:a.revision}));
     await showBoard(op==='end'?null:a.id);problem.textContent='Alteração salva no Mundo de Batalha.';
    })
   });
  }
  const picked=records.agenda.find(s=>s.id===id);
  if(picked)edit(picked,records.masters);
  else{page('board','Painel do Mestre');board(root,records,role==='admin',{edit})}
 }
 function close(){
  dialog.close();resume();
 }
 function previous(){
  if(busy)return;
  if(tab==='edit')run(showBoard);
  else if(tab!=='home')home();
  else if(active)close();
 }
 function open(){
  if(!dialog.open&&beforeOpen()){
   home();dialog.showModal();refresh();
  }
 }
 toggle.onclick=open;proceed.onclick=()=>{if(!busy)close()};back.onclick=previous;
 dialog.oncancel=e=>{e.preventDefault();previous()};
 function adopt(next){
  data=next;role=data.role;updateBar();
 }
 async function run(fn){
  if(busy)return;
  busy=true;epoch++;problem.textContent='';root.inert=true;
  try{await fn()}catch(e){problem.textContent=warnings[e.message]||warnings.network}
  finally{root.inert=false;busy=false;schedule(0)}
 }
 function atmosphere(values){
  for(const k of ['period','climate','risk','residents']){
   const node=$('#'+k);node.value=values[k];node.dispatchEvent(new Event(k==='residents'?'change':'input',{bubbles:true}));
  }
 }
 function settings(s,initial){
  if(s.kind==='free'||s.kind==='team'){
   if(oldSky){atmosphere(oldSky);oldSky=null}
   fx.configure(null);return;
  }
  if(!oldSky)oldSky=Object.fromEntries(['period','climate','risk','residents'].map(k=>[k,$('#'+k).value]));
  const cfg=s.config;
  atmosphere({...cfg,residents:cfg.population});
  const theme=cfg.effect==='none'?null:cfg.effect;
  fx.configure({kind:s.kind,title:s.title,theme,label:labels[s.kind],accent:({hex:'#fa467f',damage:'#fa7239',space:'#75b5ff'})[theme]||'#eec380'});
  if(initial)fx.introduce(cfg.intro,s.title,district(cfg.start));
 }
 function scope(s){return s.kind==='free'?'free':(s.kind==='team'?'team:':'session:')+s.id}
 async function join(s,automatic=false){
  const same=active&&scope(s)===scope(active);
  if(!automatic&&same&&s.revision===active.revision){close();return}
  if(!same&&active?.kind==='free')returnArea=location().id;
  const id=s.kind==='free'?returnArea:s.config.start;
  halt();
  await relocate(id,scope(s),role==='admin'||s.lead===true,s.kind==='team'?s.title:null);
  active=s;if(!same)lastCue=s.cue_id||0;started=true;updateBar();
  if(!automatic)close();else resume();
  settings(s,!automatic);
 }
 function schedule(ms){
  clearTimeout(timer);
  if(!document.hidden&&role)timer=setTimeout(refresh,ms??(active?.kind!=='free'&&active?2500:Math.max(250,Math.min(12000,(data?.next??10)*1000+80))));
 }
 async function reconcile(){
  if(!active||active.kind==='free')return;
  const live=active.kind==='team'?accepted().map(team).find(t=>t.id===active.id):data.sessions.find(s=>s.id===active.id);
  if(!live){
   await join(free,true);
   if(dialog.open)home();
   return;
  }
  if(live.revision===active.revision&&live.lead===active.lead&&!(live.cue_id>lastCue))return;
  const changed=JSON.stringify(live.config)!==JSON.stringify(active.config)||live.kind!==active.kind;
  const cue=live.cue_id>lastCue?live.cue:null;
  if(live.config.start!==active.config.start||live.lead!==active.lead){
   await join(live,true);
  }else{
   if(active.status!==live.status)halt();
   active=live;updateBar();
   if(changed){settings(live,false);resume()}
  }
  if(cue&&!characters().visible&&live.status!=='paused'&&!dialog.open&&!fx.busy&&!$('#sky').open&&!$('#atlas').open){
   halt();fx.narrate(cue);lastCue=live.cue_id;
  }
 }
 async function refresh(){
  if(!role||document.hidden)return;
  if(refreshing||busy){schedule(800);return}
  refreshing=true;const stamp=epoch;
  try{
   const result=await api('list');
   if(stamp!==epoch)return;
   const altered=JSON.stringify([data?.sessions,data?.teams])!==JSON.stringify([result.sessions,result.teams]);
   adopt(result);
   if(active&&active.kind!=='free'){
    busy=true;
    try{await reconcile()}finally{busy=false}
   }
   if(dialog.open&&(tab==='home'||tab==='pick')&&altered)home();
  }catch{
   if(stamp!==epoch)return;
   data=null;updateBar();
   if(dialog.open){home();problem.textContent=warnings.network}
   if(active&&active.kind!=='free'){
    try{await join(free,true)}catch{halt();started=false;open()}
   }
  }finally{refreshing=false;schedule()}
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();else clearTimeout(timer)});
 updateBar();
 return {open,request:api,get busy(){return dialog.open},get running(){return started},
  get locked(){return active?.kind!=='free'},get paused(){return active?.status==='paused'},
  get directing(){return leader()&&active?.kind!=='team'},get admin(){return role==='admin'},
  get label(){return labels[active?.kind||'free']},get moderate(){return role==='admin'||!!active?.lead},
  get group(){return active?scope(active):'free'}};
}
