import {canvas} from './core.js';
import {models} from './catalog.js';
import {cycles,bearings,yaw} from './kinetics.js';
import {angle,azimuthIndex,toGame} from '../contract.js';
import {forms} from './effects.js';
import {createStudio} from './studio.js';
import {validate,bake,coverage} from './check16.js';
import {zip} from './pack.js';
const $=id=>document.getElementById(id);
function text(message,kind=''){
 $('report').textContent=message;$('report').className=kind;
}
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function png(cv){return new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no(Error('Falha na imagem.'))))}
const load=async url=>{const im=new Image();im.src=url;await im.decode();return im};
export function installStudio({current,known,names,save,art,show,fail}){
 const modal=$('dual'),screen=$('dualCanvas'),dst=screen.getContext('2d');
 const layer=canvas(1000,800),btns=[],sizes={tiny:.22,normal:1,giant:2.75};
 let o,config,imgs,viewer,reference,library,last,raf,playing=true,job,turn=0,target=0,
   time=0,u=0,mult=1,goal=1,mode='hq',dirty=true,passed=false,lock=false;
 const action=()=>cycles.find(a=>a[0]===$('action16').value);
 const token=()=>o.name.replace(/[^\p{L}\d-]+/gu,'-');
 for(const [key,title] of cycles)$('action16').add(new Option(title,key));
 for(const [k,value] of Object.entries(forms))$('form16').add(new Option(value,k));
 for(const id of Object.keys(models))$('bodyType').add(new Option(names[id],id));
 for(const [i,name] of bearings.entries()){
  const b=document.createElement('button');b.textContent=name;
  b.onclick=()=>{target=angle(i);dirty=true};
  btns.push(b);$('bearings').append(b);
 }
 function settings(){
  return {mode,key:action()[0],u,angle:turn,cm:config.cm,wind:+$('breeze').value/100,zoom:+$('dZoom').value/100,
   pitch:+$('elevation').value,form:$('form16').value,talk:$('speech').checked,blinking:$('blink').checked,time,mult};
 }
 function sync(){
  const cfg=models[config.model],face=cfg.face,info=cfg.wing?'Asas de '+cfg.wing:cfg.tail?'Cauda articulada':cfg.veil?'Forma astral':cfg.cape?'Manto articulado':'Corpo articulado';
  $('dInfo').textContent=info+' • '+(config.measured?'altura definida':'altura estimada')+(cfg.veil?' • sem feições humanas':config.model==='refrato'?' • visor opaco':'');
  $('speech').disabled=lock||!face[2];$('blink').disabled=lock||!face[1];
  if(!face[2])$('speech').checked=false;
  if(!face[1])$('blink').checked=false;
  $('flagBox').hidden=$('form16').value==='base';
  $('flag').checked=config.allowed.includes($('form16').value);
  const room=$('dRoom').checked;
  $('elevation').disabled=$('dZoom').disabled=lock||room;
  $('deg').textContent=room?'7° • cenário':$('elevation').value+'°';$('gust').textContent=$('breeze').value+'%';
  $('hqMode').classList.toggle('on',mode==='hq');$('threeMode').classList.toggle('on',mode==='3d');
  for(const [id,v] of Object.entries(sizes))$(id).classList.toggle('on',goal===v);
  $('dPlay').textContent=playing?'Ⅱ Pausar':'▷ Reproduzir';
  $('dSave').disabled=!passed||lock;
  $('dRoom').parentElement.hidden=!art.library;
  $('dualCanvas').parentElement.classList.toggle('room',$('dRoom').checked);
  dirty=true;
 }
 function resetPass(){passed=false;$('dProgress').value=0;text('Confira a silhueta nas oito direções e valide antes de salvar.');sync()}
 function fit(){
  viewer.load(imgs,config.model);resetPass();last=0;
 }
 function draw(now){
  if(!modal.open)return;
  raf=requestAnimationFrame(draw);
  if(lock||document.hidden)return;
  const a=target-turn,delta=Math.atan2(Math.sin(a),Math.cos(a)),changing=Math.abs(delta)>.001||Math.abs(mult-goal)>.001;
  if(!dirty&&((!playing&&!changing)||now-last<1000/34))return;
  const dt=last?Math.min(.075,(now-last)/1000):0;last=now;
  const [key,,duration]=action(),step=dt*Number($('rate').value);
  if(playing){
   u+=step/duration;time+=step;
   if(u>=1){
    if(key==='lift'||key==='land')$('action16').value=key==='lift'?'fly':'idle';
    u%=1;
   }
  }
  if(Math.abs(delta)<.001)turn=target;else turn+=delta*(1-Math.exp(-dt*16));
  mult=Math.abs(mult-goal)<.001?goal:mult+(goal-mult)*(1-Math.exp(-dt*4.6));
  const opt=settings(),dir=azimuthIndex(turn),room=$('dRoom').checked;
  if(room){opt.zoom=1;opt.pitch=7;opt.mode='hq'}
  const stats=viewer.render({...opt,dt,reset:dt===0});
  dst.clearRect(0,0,1000,800);
  if(room&&library){
   dst.drawImage(library,0,-130,1000,1000);
   const px=1.04;
   if(reference){
    const height=px*(known.get('axio')?.scale16?.cm||120)*500/486;
    const w=height*reference.width/reference.height;
    dst.drawImage(reference,355-w/2,544-height*.986,w,height);
   }
   const k=opt.cm*mult*px/(486*stats.factor*(800/stats.view));
   dst.drawImage(layer,578-stats.origin[0]*k,544-stats.origin[1]*k,1000*k,800*k);
  }else dst.drawImage(layer,0,0);
  $('readout').textContent=(room?'BIBLIOTECA':mode==='hq'?'2,5D • HQ':'3D')+'   /   '+bearings[dir]+'   /   '+action()[1].toUpperCase();
  $('metres').textContent=(config.cm*mult/100).toFixed(2).replace('.',',')+' m   ·   '+mult.toFixed(2).replace('.',',')+'×   ·   '+stats.triangles.toLocaleString('pt-BR')+' triângulos';
  btns.forEach((b,i)=>b.classList.toggle('on',dir===i));$('scrub').value=Math.round(u*1000);dirty=false;
 }
 async function open(){
  const actor=current();
  if(!actor?.checked||actor.busy||lock)return;
  const res=actor.result;
  $('studio').disabled=true;
  try{
   const urls=[4,2,0].map(dir=>res.frames[res.views.findIndex(v=>v.dir===dir)]?.inkURL);
   if(urls.some(u=>!u))throw Error('Em Revisar recortes, indique frente, perfil direito e costas.');
   imgs=await Promise.all(urls.map(load));if(actor!==current()||actor.result!==res)return;
   o=actor;
   const score=id=>{
    const r=known.get(id)?.result;
    if(!r)return 99;
    return [4,2,0].reduce((v,d,i)=>{
     const f=r.frames[r.views.findIndex(v=>v.dir===d)];return v+(f?Math.abs(f.width/f.height-imgs[i].width/imgs[i].height):3);
    },0);
   };
   const model=models[o.id]?o.id:Object.keys(models).sort((a,b)=>score(a)-score(b))[0];
   config=structuredClone(o.scale16||{model,cm:models[model].cm,allowed:o.lab?.allowed||[],wind:32});
   $('dName').textContent=o.name;$('bodyType').value=config.model;$('cm').value=config.cm;
   $('action16').value='idle';$('form16').value='base';$('breeze').value=config.wind;$('dZoom').value=100;
   $('blink').checked=true;$('speech').checked=false;$('dRoom').checked=false;$('elevation').value=5;
   turn=target=u=time=last=0;playing=true;goal=mult=1;mode='hq';
   viewer??=createStudio(layer,900);fit();modal.showModal();modal.scrollTop=0;
   raf=requestAnimationFrame(draw);
   if(!library&&art.library)library=await load(art.library);
   const ref=known.get('axio')?.result?.frames[0];
   if(ref)reference=await load(ref.inkURL);
  }catch(e){fail(e.message.includes('WebGL')?Error('O estúdio articulado precisa do WebGL 2. Ative a aceleração gráfica ou use o ensaio anterior.'):e)}
  finally{$('studio').disabled=!current()?.checked||current()?.busy}
 }
 $('studio').onclick=open;
 $('hqMode').onclick=()=>{mode='hq';target=yaw(azimuthIndex(turn));sync()};
 $('threeMode').onclick=()=>{mode='3d';$('dRoom').checked=false;sync()};
 $('dRoom').onchange=()=>{if($('dRoom').checked){mode='hq';target=yaw(azimuthIndex(turn))}sync()};
 $('bodyType').onchange=()=>{config.model=$('bodyType').value;fit()};
 $('cm').onchange=()=>{
  config.cm=Math.round(Math.max(50,Math.min(320,+$('cm').value||config.cm)));$('cm').value=config.cm;config.measured=true;resetPass();
 };
 for(const [id,k] of Object.entries(sizes))$(id).onclick=()=>{goal=k;sync()};
 $('action16').onchange=()=>{u=0;playing=true;last=0;sync()};
 $('form16').onchange=sync;
 $('flag').onchange=()=>{
  const f=$('form16').value;config.allowed=config.allowed.filter(k=>k!==f);
  if($('flag').checked&&f!=='base')config.allowed.push(f);
 };
 for(const k of ['speech','blink','dZoom','elevation'])$(k).oninput=sync;
 $('breeze').oninput=()=>{config.wind=+$('breeze').value;resetPass()};
 $('dPlay').onclick=()=>{playing=!playing;last=0;sync()};
 $('scrub').oninput=()=>{playing=false;u=+$('scrub').value/1000;time=u*action()[2];last=0;sync()};
 let drag=null;
 screen.onpointerdown=e=>{if(lock)return;screen.setPointerCapture(e.pointerId);drag=[e.clientX,turn]};
 screen.onpointermove=e=>{if(drag){target=turn=drag[1]+(e.clientX-drag[0])*Math.PI*2/screen.clientWidth;dirty=true}};
 screen.onpointerup=screen.onpointercancel=()=>{drag=null;if(mode==='hq')target=yaw(azimuthIndex(turn))};
 function freeze(v){
  lock=v;
  for(const el of modal.querySelectorAll('button,input,select'))if(!['exitDual','dAudit'].includes(el.id))el.disabled=v;
  $('dAudit').disabled=v&&!job;$('dAudit').textContent=job?'Interromper':'Executar bateria de testes';
  $('exitDual').disabled=v&&!job;sync();
 }
 $('dAudit').onclick=async()=>{
  if(job){job.abort();return}
  const task=job=new AbortController();passed=false;freeze(true);
  try{
   const r=await validate(viewer,settings(),(v,name)=>{$('dProgress').value=v;text('Verificando '+name+'…')},task.signal);
   if(task.signal.aborted)return;
   passed=!r.errors.length;
   text(passed?r.count+' verificações passaram. Revise os gestos e o caimento das roupas.':r.errors.join(' '),passed?'good':'bad');
  }catch(e){text(e.message,'bad')}
  finally{job=null;last=0;freeze(false)}
 };
 $('dSave').onclick=()=>{
  if(!passed||lock)return;
  o.scale16=structuredClone(config);o.subtitle.textContent=config.cm+' cm · '+o.views.length+' vistas';
  save((msg,ok)=>text(msg,ok?'good':'bad'));show();
 };
 async function out(kind){
  if(lock)return;
  const opt={...settings(),decor:false,reset:true};
  if($('dRoom').checked){opt.zoom=1;opt.pitch=7;opt.mode='hq'}
  freeze(true);
  try{
   if(kind==='glb'){
    text('Preparando esqueleto e movimento…');
    download(await bake(viewer.model,action(),opt),token()+'-'+opt.key+'.glb');
    text('GLB exportado com o ciclo atual. A câmera, a fala e os efeitos ficam no estúdio.');
   }else if(kind==='shot'){
    viewer.render(opt);download(await png(layer),token()+'-'+opt.key+'.png');text('Quadro transparente exportado.');
   }else{
    const files=[],manifest={name:o.name,mode:opt.mode,action:opt.key,cm:opt.cm,scale:opt.mult,derived:true,views:[],published:false};
    for(const [dir,name] of bearings.entries()){
     const stat=viewer.render({...opt,angle:angle(dir)});
     if(coverage(viewer.layer).edge>2)throw Error('Vista '+name+' cortada. Reduza o zoom antes de exportar.');
     files.push([name+'.png',await png(layer)]);
     manifest.views.push({name,dir,gameIndex:toGame(dir),pivot:[stat.origin[0]/1000,stat.origin[1]/800]});
    }
    files.push(['direcoes.json',new Blob([JSON.stringify(manifest,null,2)])]);download(await zip(files),token()+'-8-vistas.zip');text('Oito ângulos calculados e pontos de apoio exportados.');
   }
  }catch(e){text(e.message,'bad')}
  finally{last=0;freeze(false)}
 }
 for(const name of ['shot','sheet8','glb'])$(name).onclick=()=>out(name);
 $('exitDual').onclick=()=>modal.close();
 modal.oncancel=e=>{if(lock&&!job)e.preventDefault()};
 modal.onclose=()=>{job?.abort();cancelAnimationFrame(raf);drag=null;imgs=null;viewer?.close();viewer=null};
}
