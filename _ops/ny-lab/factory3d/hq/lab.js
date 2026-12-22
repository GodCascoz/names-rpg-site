import {canvas} from './core.js';
import {profiles,dist} from './rig.js';
import {actions,pose,lateral,tau} from './motion.js';
import {forms} from './effects.js';
import {assemble,battery,draw,keys,rigFrame,surface} from './stage.js';
const $=id=>document.getElementById(id);
const say=(txt,kind='')=>{$('verdict').textContent=txt;$('verdict').className=kind};
function match(images,known){
 // Compare normalized silhouettes of the two panels, not filenames.
 const sizes={verbena:[.45,.34],noctis:[.46,.34],apostelwein:[.43,.40],promethea:[.44,.28],wanda:[.77,.58],axio:[.5,.42]};
 for(const id of Object.keys(sizes)){
  const r=known.get(id)?.result;
  if(r)sizes[id]=[4,2].map((d,i)=>{
   const f=r.frames[r.views.findIndex(v=>v.dir===d)];
   return f?f.width/f.height:sizes[id][i];
  });
 }
 return Object.keys(sizes).map(id=>{
  const score=images.reduce((s,im,i)=>s+(im?Math.abs(im.width/im.height-sizes[id][i]):0),0);
  return {id,score};
 }).sort((a,b)=>a.score-b.score)[0].id;
}
export function install({current,names,known,save,edit,fail}){
 const lab=$('lab'),screen=$('screen'),c=screen.getContext('2d'),buf=[c,canvas(screen.width,screen.height).getContext('2d')];
 let actor,images,rigs,setup,profile=0,phase=0,clock=0,last=0,playing=true,raf,ctrl,point=-1,passed=false,dirty=true;
 const action=()=>actions.find(a=>a[0]===$('act').value);
 for(const [key,label] of actions)$('act').add(new Option(label,key));
 for(const [k,v] of Object.entries(forms))$('material').add(new Option(v,k));
 for(const k of Object.keys(profiles))$('template').add(new Option(names[k],k));
 function play(on){
  playing=on;$('play').textContent=on?'Ⅱ Pausar':'▷ Reproduzir';last=0;dirty=true;
 }
 function disable(active){
  for(const id of ['template','restore','applyRig','grant','review'])$(id).disabled=active;
  $('audit').textContent=active?'Interromper testes':'Executar bateria de testes';
 }
 function invalidate(){
  passed=false;$('fix').hidden=true;$('applyRig').disabled=true;$('checks').replaceChildren();$('meter').value=0;
  say('15 movimentos × 7 formas. Teste a configuração antes de salvar.');
 }
 function remake(){
  rigs=assemble(images,setup.model,setup.changes);dirty=true;invalidate();
 }
 function state(){
  const f=$('material').value;
  $('grant').parentElement.hidden=f==='base';
  $('grant').checked=setup.allowed.includes(f);
  const side=$('bones').open?profile:+lateral.has(action()[0]);
  $('review').hidden=!!rigs[0]&&!!rigs[1];
  $('snap').disabled=!rigs[side]||$('bones').open;
  $('stamp').textContent=rigs[side]?(side?'PERFIL':'FRENTE')+'   /   '+($('bones').open?'AJUSTE':forms[f].toUpperCase()):'VISTA AUSENTE';
  screen.style.cursor=$('bones').open?'crosshair':'default';
  dirty=true;
 }
 function frame(now){
  if(!lab.open)return;
  raf=requestAnimationFrame(frame);
  if(document.hidden)return;
  const [key,,period]=action(),editing=$('bones').open;
  if(!dirty&&(!playing||editing||now-last<1000/36))return;
  const dt=last?Math.min(.06,(now-last)/1000):0;last=now;
  if(playing&&!editing){phase=(phase+dt*Number($('speed').value)/period)%1;clock=(clock+dt*Number($('speed').value)*2.6)%tau}
  $('seek').value=Math.round(phase*1000);dirty=false;
  const r=rigs[editing?profile:+lateral.has(key)];
  if(!r){c.clearRect(0,0,screen.width,screen.height);return}
  if(editing){
   rigFrame(c,r);return;
  }
  draw(buf,r,pose(r,key,phase),$('material').value,true,clock);
 }
 function chooseAction(key){
  $('act').value=key;phase=0;profile=+lateral.has(key);$('bones').open=false;play(true);state();
 }
 $('motion').onclick=async()=>{
  actor=current();
  if(!actor?.checked||actor.busy)return;
  $('motion').disabled=true;
  try{
   const r=actor.result;
   images=await Promise.all([4,2].map(async dir=>{
    const i=r.views.findIndex(v=>v.dir===dir);
    if(i<0)return null;
    const im=new Image();im.src=r.frames[i].inkURL;await im.decode();return im;
   }));
   if(current()!==actor||actor.result!==r)return;
   setup=structuredClone(actor.lab||{model:profiles[actor.id]?actor.id:match(images,known),changes:{},allowed:[]});
   $('actor').textContent=actor.name;$('template').value=setup.model;$('material').value='base';$('speed').value=1;
   disable(false);remake();chooseAction('wave');clock=0;
   if(!images.every(Boolean))say('Falta frente ou perfil direito. Corrija as vistas para validar todos os ensaios.','bad');
   else if(!profiles[actor.id]&&!actor.lab)say('Molde sugerido pela proporção. Confira os pontos em Ajustar articulações antes de salvar.');
   lab.showModal();lab.scrollTop=0;raf=requestAnimationFrame(frame);
  }catch(e){fail(e)}
  finally{$('motion').disabled=!current()?.checked||current()?.busy}
 };
 $('act').onchange=()=>chooseAction($('act').value);
 $('material').onchange=state;
 $('grant').onchange=()=>{
  const f=$('material').value;
  setup.allowed=setup.allowed.filter(k=>k!==f);
  if($('grant').checked&&f!=='base')setup.allowed.push(f);
 };
 $('play').onclick=()=>{if($('bones').open){$('bones').open=false;play(true)}else play(!playing)};
 $('seek').oninput=()=>{play(false);phase=+$('seek').value/1000;clock=phase*tau};
 $('bones').ontoggle=()=>{if(lab.open)state()};
 $('front').onclick=()=>{profile=0;state()};
 $('side').onclick=()=>{profile=1;state()};
 $('restore').onclick=()=>{delete setup.changes[profile];remake();state()};
 $('template').onchange=()=>{setup.model=$('template').value;setup.changes={};remake();state()};
 function position(e){
  const rect=screen.getBoundingClientRect();
  return [(e.clientX-rect.x)/rect.width*800-400,(e.clientY-rect.y)/rect.height*640-65];
 }
 screen.onpointerdown=e=>{
  if(!$('bones').open||ctrl||!rigs[profile])return;
  const q=position(e),pts=rigs[profile].pts[1];point=pts.findIndex(a=>dist(q,a)<18);
  if(point<0)return;
  screen.setPointerCapture(e.pointerId);
  setup.changes[profile]=[...rigs[profile].m];
 };
 screen.onpointermove=e=>{
  if(point<0||ctrl)return;
  const [x,y]=position(e),m=setup.changes[profile],r=rigs[profile];
  const i=2*point+1;
  const a=m[i]=Math.round(profile?x:Math.abs(x-m[0]));
  m[i+1]=Math.round(Math.min(498,Math.max(1,y)));
  r.pts[1][point]=[a+(profile?0:m[0]),m[i+1]];dirty=true;
 };
 function release(){if(point!==-1){point=-1;remake();state()}}
 screen.onpointerup=screen.onpointercancel=release;
 $('audit').onclick=async()=>{
  if(ctrl){ctrl.abort();return}
  release();$('bones').open=false;
  invalidate();disable(true);play(false);
  const task=ctrl=new AbortController();
  say('Verificando articulações, continuidade e renderização…');
  try{
   const rows=await battery(rigs,(n,row)=>{
    $('meter').value=n;
    const bt=document.createElement('button'),errors=Object.entries(row.errors);
    bt.textContent=row.label+' • '+(row.failed?(row.reason||errors.map(([f,e])=>forms[f]+' — '+e).join(' ')):'7/7');
    if(row.failed)bt.className='bad';
    bt.onclick=()=>{if(errors.length)$('material').value=errors[0][0];chooseAction(row.key);lab.scrollTop=0};
    $('checks')[row.failed?'prepend':'append'](bt);
    say(n+' de '+actions.length+' movimentos verificados…');
   },task.signal);
   if(ctrl!==task)return;
   if(!rows)return say('Teste interrompido. Execute novamente para salvar.','bad');
   const bad=rows.reduce((n,r)=>n+r.failed,0);
   passed=!bad;
   const affected=[...new Set(rows.filter(r=>r.failed).map(r=>+lateral.has(r.key)))];
   $('fix').hidden=!bad||!images.every(Boolean)||!affected.some(j=>setup.changes[j]);
   $('fix').onclick=()=>{
    if(ctrl)return;
    for(const j of affected)delete setup.changes[j];
    remake();state();$('audit').click();
   };
   say(bad?bad+' falhas. Corrija os itens destacados e repita a bateria.':'105/105 verificações técnicas passaram. Confira visualmente mãos, roupas e apoios.',bad?'bad':'good');
  }catch(e){say('Falha ao testar. '+e.message,'bad')}
  finally{if(ctrl===task){ctrl=null;disable(false);$('applyRig').disabled=!passed;play(true)}}
 };
 $('applyRig').onclick=()=>{
  if(!passed||ctrl)return;
  actor.lab=structuredClone(setup);say('Salvando…');
  save((message,ok)=>say(message,ok?'good':'bad'));
 };
 $('snap').onclick=()=>{
  const [key]=action(),r=rigs[+lateral.has(key)],f=$('material').value;
  if(!r||$('bones').open)return;
  const a=document.createElement('a');a.download=actor.name.replace(/[^\p{L}\d-]+/gu,'-')+'-'+key+'-'+f+'.png';
  a.href=draw(surface(1000),r,pose(r,key,phase),f,false,clock).toDataURL();a.click();
 };
 $('review').onclick=()=>{lab.close();edit().catch(fail)};
 $('leave').onclick=()=>lab.close();
 lab.onclose=()=>{ctrl?.abort();ctrl=null;point=-1;cancelAnimationFrame(raf);images=null;rigs=null};
}
