import {areas,names} from '../v4/rooms.js?v=12.0';

const labels={free:'Livre',chapter:'Capítulo',event:'Evento'};
const themes={
 cosmic:{color:'#ecb653',period:'Entardecer',climate:'Limpo'},
 space:{color:'#75b5ff',period:'Noite',climate:'Limpo'},
 hex:{color:'#fa467f',period:'Madrugada',climate:'Névoa'},
 damage:{color:'#fa7239',period:'Tarde',climate:'Ventania'}
};
const district=id=>names[areas.findIndex(a=>a.id===id)];
const defaultKicker='Laboratório Ômega · Nova York';

// A draft remains separate from the running mode until the starting map is ready.
// Only the authenticated laboratory loads this selector. No session data is sent.
export function gameModes($,{fx,beforeOpen,location,relocate,resume}){
 const dialog=$('#modes'),choices=$('#modeChoices'),setup=$('#modeSetup'),fields=setup.querySelector('fieldset');
 const start=$('#modeStart'),target=$('#modeNext'),title=$('#modeName'),intro=$('#modeIntro'),second=$('#modeSecond');
 const theme=$('#modeTheme'),period=$('#modePeriod'),climate=$('#modeClimate'),problem=$('#modeProblem');
 const button=$('#modeButton'),heading=$('#modeTitle'),kicker=$('#modeKicker');
 const drafts=new Map();
 let current=null,editing=null,baseline=null,loading=false,nextPlayed=false;
 for(const [i,area] of areas.entries()){
  const label=names[i]+(area.borough?' · '+area.borough:'');
  start.add(new Option(label,area.id));target.add(new Option(label,area.id));
 }
 for(const [source,select] of [[$('#period'),period],[$('#climate'),climate]]){
  for(const o of source.options)select.add(new Option(o.text,o.value));
 }
 const sky=()=>({period:$('#period').value,climate:$('#climate').value});
 function useSky(value){
  $('#period').value=value.period;$('#climate').value=value.climate;
  $('#climate').dispatchEvent(new Event('input',{bubbles:true}));
 }
 function counts(){
  $('#introCount').textContent=intro.value.length+' / 200';
  $('#secondCount').textContent=second.value.length+' / 200';
 }
 function syncTarget(){
  for(const option of target.options)option.disabled=option.value===start.value;
  if(start.value===target.value)target.value='';
  second.required=editing==='chapter'&&target.value!=='';
  $('#secondLabel').hidden=!second.required;
  second.disabled=!second.required;
 }
 function snapshot(){
  return {kind:editing,title:title.value.trim(),start:Number(start.value),intro:intro.value.trim(),
   next:editing==='chapter'&&target.value!==''?Number(target.value):null,second:second.value.trim(),
   period:period.value,climate:climate.value,theme:theme.value};
 }
 function prepare(kind){
  editing=kind;problem.textContent='';
  const event=kind==='event',area=location(),preset=event?themes.cosmic:sky();
  const d=drafts.get(kind)||{start:area.parent??area.id,title:'',intro:'',next:null,second:'',
   theme:'cosmic',period:preset.period,climate:preset.climate};
  dialog.dataset.kind=kind;
  kicker.textContent='Preparação local · Ômega';heading.textContent='Preparar '+labels[kind];
  choices.hidden=true;setup.hidden=false;
  title.value=d.title;intro.value=d.intro;start.value=d.start;
  theme.value=d.theme;period.value=d.period;climate.value=d.climate;
  target.value=d.next??'';second.value=d.second;
  $('#themeLabel').hidden=!event;$('#sceneLabel').hidden=event;
  $('#modeHint').textContent=event?'O tema sugere o clima e o período. Você pode ajustá-los. Cada entrada em um bairro ativa o efeito por 12 segundos.':
   'Se definir outro bairro, o mapa indica o caminho. A segunda narração toca uma vez, ao chegar.';
  $('#modeBegin').textContent='Iniciar '+labels[kind];
  syncTarget();counts();dialog.scrollTop=0;title.focus({preventScroll:true});
 }
 function destination(){
  return current?.kind==='chapter'&&!nextPlayed?current.next:null;
 }
 function menu(){
  problem.textContent='';setup.hidden=true;choices.hidden=false;editing=null;
  kicker.textContent=defaultKicker;heading.textContent='Escolha o modo de jogo';
  dialog.dataset.kind=current?.kind||'free';
  const dest=destination();
  $('#modeStatus').textContent=current?'Em curso · '+labels[current.kind]+(current.title?' — '+current.title:'')+
   (dest!==null?' · Próxima cena em '+district(dest):''):'';
  $('#resumeActions').hidden=!current;
  $('#replayMode').hidden=!current?.title;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $(current?'#resumeMode':'#chooseFree').focus({preventScroll:true});
 }
 function open(){
  if(!dialog.open&&beforeOpen())menu();
 }
 function leave(){
  dialog.close();resume();
 }
 function back(){
  if(loading)return;
  if(editing){drafts.set(editing,snapshot());menu()}
  else if(current)leave();
 }
 async function launch(config){
  if(loading)return;
  problem.textContent='';loading=true;fields.disabled=true;
  $('#modeBack').disabled=$('#modeBegin').disabled=true;
  const changed=config.start!==location().id;
  if(changed)problem.textContent='Preparando '+district(config.start)+'…';
  try{
   await relocate(config.start,!current);
  }catch(err){
   problem.textContent=err.message==='pose'?'Volte ao mapa e fique em pé antes de mudar de bairro.':'Não foi possível abrir esse bairro. Escolha outro ou tente novamente.';
   return;
  }finally{
   loading=false;fields.disabled=false;
   $('#modeBack').disabled=$('#modeBegin').disabled=false;
  }
  const free=config.kind==='free';
  if(!free){
   baseline??=sky();useSky(config);
  }else if(baseline){
   useSky(baseline);baseline=null;
  }
  current=config;nextPlayed=false;
  button.dataset.kind=current.kind;
  button.title='Modo '+labels[current.kind]+' (G)';
  button.setAttribute('aria-label',button.title);
  document.body.dataset.mode=current.kind;
  fx.configure(free?null:config);
  leave();
  if(!free)fx.introduce(config.intro,config.title,district(config.start));
 }
 function arrival(){
  if(destination()!==location().id)return false;
  nextPlayed=true;
  fx.introduce(current.second,current.title,location().name);
  return true;
 }
 function guide(stops,paths){
  const dest=destination();
  if(dest===null)return;
  const hop=paths.get(dest);
  if(!hop||location().parent!=null)return;
  $('#guide').textContent='Próxima cena em '+district(dest)+' · Siga para '+hop.name+'.';
  const next=stops.querySelector('[data-area="'+hop.id+'"]');
  if(next){next.classList.add('toward');stops.prepend(next)}
 }
 button.onclick=open;
 $('#chooseFree').onclick=()=>{
  if(current?.kind==='free')leave();
  else launch({kind:'free',start:location().id});
 };
 $('#chooseChapter').onclick=()=>prepare('chapter');
 $('#chooseEvent').onclick=()=>prepare('event');
 $('#modeBack').onclick=back;
 $('#resumeMode').onclick=leave;
 $('#replayMode').onclick=()=>{leave();fx.introduce(current.intro,current.title,district(current.start))};
 dialog.oncancel=e=>{e.preventDefault();back()};
 start.onchange=target.onchange=syncTarget;
 theme.onchange=()=>{const t=themes[theme.value];period.value=t.period;climate.value=t.climate};
 setup.oninput=()=>{counts();problem.textContent=''};
 setup.onsubmit=e=>{
  e.preventDefault();
  const d=snapshot();
  if(!d.title||!d.intro||d.next!==null&&!d.second){
   problem.textContent='Preencha o título e as narrações com texto.';
   (!d.title?title:!d.intro?intro:second).focus();return;
  }
  drafts.set(editing,d);
  const event=editing==='event';
  launch({...d,theme:event?d.theme:null,accent:event?themes[d.theme].color:'#eec380',
   label:event?theme.selectedOptions[0].text:'Capítulo'});
 };
 return {open,arrival,guide,get busy(){return dialog.open},get running(){return !!current&&!loading},
  get label(){return current?labels[current.kind]:'Livre'}};
}
