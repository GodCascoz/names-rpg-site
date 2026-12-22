import {models} from '../v3/avatar.h18.js?rev=afaed6b';
import {portrait} from '../v5/social.h18.js?rev=afaed6b';
import {button,el} from '../v15/board.js';

const stats={forca:'Força',velocidade:'Corrida',voo:'Voo',nado:'Nado',maestria:'Maestria corpórea',
 durabilidade:'Durabilidade',projecao:'Projeção de energia',inteligencia:'Inteligência',luta:'Estilo de luta'};
const threat=['','Urbana','Continental','Planetária','Cósmica','Multiversal'];
const warnings={stale:'A ficha mudou ou perdeu a aprovação. Atualize a lista para continuar.',
 network:'Não foi possível carregar os dados. Tente atualizar a lista.',
 locked:'Volte ao Modo Livre para trocar de personagem.',paused:'A sessão está pausada.',
 offline:'Aguarde a conexão com a sala.',slow:'Aguarde um instante entre duas ações.',
 moved:'A sala mudou. Confira o histórico antes de repetir a ação.',
 idle:'Pouse ou levante antes de trocar a ficha ou a aparência.',
 map:'Não foi possível carregar o visual. A troca foi cancelada.',
 blocked:'Conclua a ação em andamento antes de usar uma técnica.'};

export function characterPanel($,{modes,ready,prepare,change,perform,released,location,say,setThreat}){
 const box=$('#dossier'),tools=$('#sheetTools'),content=$('#sheetContent'),feedback=$('#sheetStatus');
 const toggle=$('#persona'),menu=$('#model'),flight=$('[data-act="flight"]');
 const api=modes.request;
 let current=null,busy=false,revision=0;
 function refresh(){
  menu.hidden=!!current;
  toggle.textContent=current?'◆ '+current.label:'Ficha e poderes';
  toggle.title=(current?current.label+' · ':'')+'Ficha e poderes (P)';
  const grounded=current&&!current.flight;
  flight.disabled=!!grounded;
  flight.title=grounded?'Esta configuração do Power Grid não concede voo.':'';
  const cast=$('[data-act="cast"]');
  cast.textContent=current?'Poderes':'Conjurar';
  cast.title=current?'Abrir as técnicas desta ficha':'Animação de ensaio';
 }
 function close(){
  if(busy)return;
  box.close();content.replaceChildren();tools.replaceChildren();feedback.textContent='';
 }
 $('#closeSheet').onclick=close;
 box.oncancel=e=>{e.preventDefault();close()};
 function revoke(){
  revision++;current=null;released();refresh();
  if(box.open){feedback.textContent=warnings.stale;content.replaceChildren()}
  else say(warnings.stale,5000);
 }
 async function run(fn,notice=''){
  if(busy)return;
  busy=true;feedback.textContent=notice;
  tools.inert=content.inert=true;$('#closeSheet').disabled=true;
  try{await fn()}catch(e){
   if(e.message==='stale')content.replaceChildren();
   feedback.textContent=warnings[e.message]||warnings.network;
  }finally{
   tools.inert=content.inert=false;$('#closeSheet').disabled=false;busy=false;
  }
 }
 function canSwap(){
  if(modes.paused)throw Error('paused');
  if(!ready())throw Error('idle');
 }
 function detach(){
  run(async()=>{
   canSwap();await api('demo');
   current=null;released();refresh();content.replaceChildren();
   feedback.textContent='Ensaio ativo. As mensagens não serão assinadas por uma ficha.';
   await list();
  });
 }
 function control(parent,label,options,value){
  const field=el(el(parent,'label',label),'select');
  options.forEach(([key,title])=>field.add(new Option(title,key)));
  field.value=value;return field;
 }
 function show({card:c,equipped,model,variant}){
  const left=el(content,'div',null,'identity'),right=el(content,'div');
  const cv=el(left,'canvas');cv.width=228;cv.height=272;
  cv.setAttribute('aria-hidden','true');
  el(left,'small',equipped?'EM USO':'FICHA APROVADA');
  el(left,'h3',c.label);
  el(left,'p',[c.species,c.faction].filter(Boolean).join(' · '));
  el(left,'p',[c.level&&'Nível '+c.level,c.points!=null?c.points+' PP':'',threat[c.threat]&&'Ameaça '+threat[c.threat]].filter(Boolean).join(' · '),'hint');
  const skin=control(left,c.temporary?'Modelo provisório':'Visual',c.models.map(k=>[k,models[k].name]),model||c.models[0]);
  const form=control(left,'Configuração da escala',c.variants.map((v,i)=>[i,v.label]),variant);
  if(c.temporary)el(left,'p','Visual de ensaio até a aprovação da arte. Sua ficha mantém o próprio codinome e os próprios poderes.','hint');
  const flightNote=el(left,'p',null,'hint');
  const blocked=current&&current.key!==c.key&&modes.running&&modes.locked;
  const apply=button(left,'Usar personagem',()=>run(async()=>{
   canSwap();
   const key=c.key,model=skin.value,variant=+form.value,stamp=revision;
   await change(model,async()=>{
    if(stamp!==revision)throw Error('stale');
    await api('equip',{key,model,variant});
   });
   current={key,label:c.label,model,variant,flight:c.variants[variant].values.voo>0,threat:c.threat};
   setThreat(c.threat);refresh();
   showAgain({card:c,equipped:true,model,variant});
   feedback.textContent=c.label+' em uso. Feche a ficha para continuar.';
  },'Preparando personagem…'),'primary');
  if(blocked)el(left,'p',warnings.locked,'hint');
  if(current&&(!modes.locked||!modes.running))button(left,'Voltar ao ensaio',detach);
  el(right,'h3','Power Grid');
  const bars=el(right,'div',null,'bars');
  el(right,'h3','Poderes e habilidades');
  const hint=el(right,'p',null,'hint'),actions=[];
  for(const t of c.techniques){
   const row=el(right,'details'),summary=el(row,'summary');
   el(summary,'small',t.group);summary.append(t.name);
   el(row,'p',t.description||'Sem descrição.');
   if(t.canShare)actions.push(button(row,'Interpretar na sala',()=>run(async()=>{
    if(!same()||!modes.running||modes.busy||modes.paused)throw Error('blocked');
    const room=location(),stamp=revision;
    await perform(async()=>api('power',{key:c.key,index:t.index,area:room,scope:modes.group}),()=>stamp===revision);
    busy=false;close();
   },'Enviando a ação…')));
   else el(row,'small','Referência de espécie');
  }
  if(!c.techniques.length)el(right,'p','Nenhuma técnica cadastrada.');
  function same(){return equipped&&current?.key===c.key&&model===skin.value&&variant===+form.value}
  function draw(){
   const values=c.variants[+form.value].values;
   bars.replaceChildren();
   for(const [stat,name] of Object.entries(stats)){
    const line=el(bars,'div',null,'stat');
    el(line,'span',name);const meter=el(line,'meter');
    meter.min=0;meter.max=10;meter.value=values[stat]||0;
    meter.setAttribute('aria-label',name);el(line,'b',meter.value);
   }
   flightNote.textContent=values.voo>0?'Voo baixo disponível. Respeite os limites da técnica.':'Voo indisponível nesta configuração.';
   apply.disabled=!!blocked||same()||modes.paused;
   apply.textContent=same()?'Em uso':equipped?'Aplicar alterações':'Usar personagem';
   const share=same()&&modes.running&&!modes.busy&&!modes.paused;
   hint.textContent=share?'Interpretar publica o nome da técnica como ação no chat e anima o avatar. O resultado é narrativo.':
    !same()?'Aplique a ficha para interpretar as técnicas.':modes.paused?warnings.paused:'No mapa, pressione P para interpretar uma técnica.';
   for(const b of actions)b.hidden=!share;
  }
  skin.onchange=()=>{portrait(skin.value,cv,true);draw()};
  form.onchange=draw;skin.onchange();
 }
 function showAgain(data){content.replaceChildren();show(data);box.scrollTop=0}
 async function inspect(key,force=false){
  content.replaceChildren();
  const stamp=revision,result=await api('sheet',{key,force});
  if(stamp!==revision&&result.equipped)throw Error('stale');
  showAgain(result);feedback.textContent='';
 }
 async function list(force=false){
  content.replaceChildren();tools.replaceChildren();
  button(tools,'Atualizar',()=>run(()=>list(true),'Consultando fichas…'));
  const {choices,current:key}=await api('sheets',{force});
  if(!choices.length){
   feedback.textContent='Nenhuma ficha aprovada nesta conta. Consulte Minhas fichas na Área do Jogador. O ensaio continua disponível.';
   return;
  }
  const choose=el(tools,'select');choose.setAttribute('aria-label','Minhas fichas aprovadas');
  for(const opt of choices)choose.add(new Option(opt.label,opt.key));
  if(key)choose.value=key;
  choose.onchange=()=>run(()=>inspect(choose.value),'Consultando a ficha…');
  tools.prepend(choose);
  await inspect(choose.value,force);
 }
 function open(){
  if(box.open||!prepare())return;
  box.showModal();run(list,'Consultando fichas…');
 }
 toggle.onclick=open;refresh();
 return {open,revoke,refresh,get visible(){return box.open},get active(){return current}};
}
