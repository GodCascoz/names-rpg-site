import {areas,names} from '../v4/rooms.js?v=12.0';
import {climates,periods} from '../v11/atmosphere.js';

export const labels={free:'Modo Livre',saga:'Modo Saga',event:'Modo Saga Evento',tie:'Modo Tie-In',team:'Modo Equipe'};
export const effects={none:'Sem efeito',cosmic:'Luz cósmica',hex:'Ruptura HEX',space:'Espaço orbital',damage:'Destruição'};
export const district=id=>names[areas.findIndex(a=>a.id===id)];
export function el(parent,tag,text,css){
 const node=document.createElement(tag);
 if(text!=null)node.textContent=text;
 if(css)node.className=css;
 parent.append(node);return node;
}
export function button(parent,label,fn,css){
 const b=el(parent,'button',label,css);b.type='button';b.onclick=fn;return b;
}
function select(parent,title,options,value){
 const node=el(el(parent,'label',title),'select');
 for(const [id,label] of options)node.add(new Option(label,id));
 node.value=value;
 return node;
}
function textArea(parent,title,value=''){
 const label=el(parent,'label',title,'wide'),count=el(label,'output');
 const field=el(label,'textarea');field.rows=2;field.maxLength=200;field.value=value;
 field.oninput=()=>{count.textContent=field.value.length+' / 200'};field.oninput();
 return field;
}
const choices=values=>values.map(x=>[x,x]);
const date=new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'});
export function board(root,boardData,admin,{edit}){
 el(root,'p','Agenda do site · Horário de Brasília. As alterações deste painel valem apenas no laboratório.');
 if(!boardData.agenda.length)el(root,'p','Nenhuma sessão atribuída em aberto.','notice');
 const list=el(root,'div',null,'cardlist');
 for(const a of boardData.agenda){
  const row=el(list,'div',null,'row');
  el(row,'strong',a.title);
  el(row,'span',labels[a.kind]+' · '+date.format(new Date(a.starts))+' · '+(a.live?a.status==='paused'?'Pausada':'Em andamento':'Agendada'),'tag');
  el(row,'p',a.players+' inscritos · '+a.present+' conexões no cenário · '+district(a.config.start));
  button(row,admin?'Configurar e conduzir':'Conduzir',()=>edit(a,boardData.masters));
 }
}
export function scene(root,a,masters,admin,{write,enter,refresh}){
 const cfg=a.config;
 el(root,'p',date.format(new Date(a.starts))+' · '+a.players+' inscritos · '+(a.live?'Em andamento':'Preparação'));
 const fields=el(root,'div',null,'fields');
 const kind=select(fields,'Modo',['saga','event','tie'].map(k=>[k,labels[k]]),a.kind);
 const leader=admin?select(fields,'Mestre de Cena',[['','Administração Ômega'],...masters.map(m=>[m.id,m.name])],a.director||''):null;
 const start=select(fields,'Cenário da sessão',areas.map((item,i)=>[item.id,names[i]]),cfg.start);
 const period=select(fields,'Período',choices(periods),cfg.period);
 const climate=select(fields,'Clima',choices(climates),cfg.climate);
 const effect=select(fields,'Efeito de entrada',Object.entries(effects),cfg.effect);
 const population=select(fields,'Civis',choices([0,3,5,8]),cfg.population);
 const risk=select(fields,'Ameaça simulada',['Ações visíveis','Urbana','Continental','Planetária','Cósmica','Multiversal'].map((v,i)=>[i,v]),cfg.risk);
 const intro=textArea(fields,'Abertura',cfg.intro);
 kind.onchange=()=>{if(kind.value==='event'&&effect.value==='none')effect.value='cosmic'};
 el(root,'p','Salvar aplica os ajustes aos participantes. Mudar o cenário reúne o grupo no novo bairro.','notice');
 const tools=el(root,'div',null,'tools');
 button(tools,'Salvar cena',()=>write('save',{kind:kind.value,director:leader?.value||'',config:{
  start:+start.value,period:period.value,climate:climate.value,effect:effect.value,
  population:+population.value,risk:+risk.value,intro:intro.value.trim()
 }}),'primary');
 button(tools,'Atualizar',refresh);
 if(!a.live)return;
 button(tools,'Entrar como mestre',enter);
 const paused=a.status==='paused';
 button(tools,paused?'Retomar':'Pausar',()=>write(paused?'resume':'pause'));
 if(!paused){
  const cue=textArea(root,'Narração para os participantes');
  button(root,'Exibir narração',()=>{
   const text=cue.value.trim();
   if(!text){cue.focus();return}
   write('narrate',{text});
  });
 }
 el(root,'p','Encerrar aqui fecha apenas a sala do laboratório. A presença e o registro de RP continuam no site.','notice');
 const end=button(root,'Encerrar no laboratório',()=>{
  end.textContent='Confirmar encerramento';end.onclick=()=>write('end');
 },'warn');
}
export function invitations(root,roster,members,send){
 const pending=roster.teams.filter(t=>t.answer==='pending');
 el(root,'p',roster.faction?'Base de '+roster.faction:'É preciso ter uma afiliação para criar uma equipe.');
 for(const t of pending){
  const row=el(root,'div',null,'row');
  el(row,'strong',t.name+' convidou você');
  const tools=el(row,'div',null,'tools');
  button(tools,'Aceitar',()=>send('accept',{id:t.id}),'primary');
  button(tools,'Recusar',()=>send('decline',{id:t.id}));
 }
 const owned=roster.teams.find(t=>t.owner);
 if(owned){
  el(root,'p','Sua equipe · '+owned.accepted+' de 10 vagas confirmadas.','notice');
  const close=button(root,'Encerrar reunião',()=>{
   close.textContent='Confirmar encerramento';close.onclick=()=>send('close',{id:owned.id});
  },'warn');return;
 }
 if(!roster.faction)return;
 el(root,'p','Selecione nove pessoas da mesma afiliação. A décima vaga é sua. Os convites ficam no jogo.');
 const box=el(root,'div',null,'checks'),ids=new Set();
 const submit=button(root,'Convidar · 0 / 9',()=>send('invite',{ids:[...ids]}),'primary');
 submit.disabled=true;
 if(members.length<9)el(root,'p','Ainda não há nove outros jogadores habilitados nesta afiliação.','notice');
 for(const m of members){
  const label=el(box,'label'),input=el(label,'input');input.type='checkbox';label.append(m.name);
  input.onchange=()=>{
   if(input.checked)ids.add(m.id);else ids.delete(m.id);
   submit.textContent='Convidar · '+ids.size+' / 9';submit.disabled=ids.size!==9;
   for(const b of box.querySelectorAll('input'))b.disabled=!b.checked&&ids.size===9;
  };
 }
}
