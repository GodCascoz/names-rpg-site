import {wardrobe} from '../v18/wardrobe.h18.js?rev=afaed6b';
import {hubUI} from '../v18/hub.h18.js?rev=afaed6b';
import {movable} from '../v6/drag.h18.js?rev=84d0e7d';
import {controlSky} from '../v11/controls.h18.js?rev=84d0e7d';
import {streetLife} from '../v12/residents.h18.js?rev=afaed6b';
import {director} from '../v13/director.h18.js?rev=afaed6b';
import {gameModes} from '../v15/modes.h18.js?rev=84d0e7d';
import {characterPanel} from '../v16/panel.h18.js?rev=afaed6b';
import {activity} from '../v15/activities.js';
import {paintPerson} from '../v12/portraits.h18.js?rev=afaed6b';
import {castShadow,groundLight,lighting,weather} from '../v11/atmosphere.h18.js?rev=84d0e7d';
import {street,lane,pavement} from '../v2/district.h18.js?rev=84d0e7d';
import {social} from '../v5/social.h18.js?rev=afaed6b';
import {alignGardenPavement} from './garden.h18.js?rev=84d0e7d';
import {loadModel,labels,directions} from './avatar.h18.js?rev=afaed6b';
import {paint as sprite} from './paint.h18.js?rev=afaed6b';
import {AvatarWalker} from './heading.h18.js?rev=84d0e7d';
import {MotionClock} from '../v2/movement.h18.js?rev=84d0e7d';
import {room,names,areas,interior,prepare,release,passage} from '../v4/rooms.h18.js?rev=84d0e7d';
import {useRoom,height,world,clamp,screen,dist,pick,kind,build,cells,lamps,solids,clues,C,S,ppm,allowed,project,spawn} from '../v2/district.h18.js?rev=84d0e7d';
const $=s=>document.querySelector(s),cv=$('canvas'),ctx=cv.getContext('2d');
const hero=new AvatarWalker(),seen=new Set(),keys=new Set(),pointers=new Map();
const clock=new MotionClock(hero);
let routeStart=null,pausedAt=null,routeTime='';
let shakeX=0,shakeY=0;
const camera={x:768,y:650,z:1,follow:true},view=p=>[(p[0]-camera.x)*camera.z+innerWidth/2+shakeX,(p[1]-camera.y)*camera.z+innerHeight/2+shakeY];
const inverse=([x,y])=>[camera.x+(x-innerWidth/2-shakeX)/camera.z,camera.y+(y-innerHeight/2-shakeY)/camera.z];
let ratio,min,max,drag,task=null,debug=false,toast,touchGap,mesh;
const msg=$('#msg'),panel=$('aside'),help=$('#helpbox'),info=$('#info');
function say(s,ms=2300){
 clearTimeout(toast);msg.textContent=s;
 if(ms)toast=setTimeout(()=>msg.textContent='',ms);
}
const menu=$('#model'),studio=$('#studio'),toggle=$('#toggle'),preview=$('#preview').getContext('2d');
const flight=$('[data-act="flight"]'),state=$('#state');
let actor,selected,previous;
const chat=social($,()=>actor,()=>keys.clear(),true);
let others=[];
for(const [panel,grip] of [['aside','h2'],['#helpbox','h2'],['#conversation','.top'],['#atlas','h2'],['#avatars','#studio']]){
 const box=$(panel);
 movable(box,box.querySelector(grip));
}
function showPanel(open){
 studio.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
 toggle.textContent=open?'Ações −':'Ações ＋';
}
toggle.onclick=()=>{dismiss();showPanel(studio.hidden)};
function flat(){return allowed(hero.pos)&&kind(hero.pos)!=='Escadaria'}
function turn(by){
 if(!actor||hero.moving||hero.route.length)return;
 hero.direction=(hero.direction+by+8)%8;
}
$('#prev').onclick=()=>turn(-1);
$('#next').onclick=()=>turn(1);
function syncPace(){
 $('[data-act="run"]').setAttribute('aria-pressed',String(actor.running));
 $('[data-act="rehearse"]')?.setAttribute('aria-pressed',String(actor.rehearsal));
}
function stop(){
 cancelTrip();
 keys.clear();hero.route=[];task=null;routeStart=null;routeTime='';
 hero.moving=false;clock.reset(performance.now());
}
async function switchModel(file){
 const key=menu.value;
 if(actor&&actor.pose!=='idle'){menu.value=selected;say('Fique em pé para trocar de avatar.');return}
 const option=menu.selectedOptions[0],name=option.textContent;
 const controls=document.querySelectorAll('#studio button');
 menu.disabled=true;if(!file)option.textContent='Carregando…';
 controls.forEach(b=>b.disabled=true);
 if(actor){
  stop();dismiss();say('Carregando '+name+'…',0);
  state.textContent='Carregando '+name+'…';
  preview.clearRect(0,0,432,328);
 }
 try{
  const fresh=file?await (await import('../v6/figure.h18.js?rev=afaed6b')).tryOn(file):await loadModel(key);
  if(file&&(characters.active||crossing||modes.paused||actor.pose!=='idle')){
   fresh.release();throw Error('Volte ao ensaio e fique em pé.');
  }
  actor?.release?.();
  if(file){
   let local=menu.querySelector('[value="local"]');
   if(!local){local=new Option('','local');local.disabled=true;menu.add(local)}
   local.textContent='Local · '+fresh.model.name;
  }else menu.querySelector('[value="local"]')?.remove();
  stop();actor=fresh;selected=file?'local':key;menu.value=selected;previous=performance.now();
  syncPace();
  $('[data-act="aura"]').setAttribute('aria-pressed','false');
  center();dismiss();
  if(file)say('Ensaio local. Os demais jogadores veem Dr. Axio.');
 }catch(e){
  if(!actor)throw e;
  menu.value=selected;say(file?'Confira as oito vistas, as medidas e o JSON da Fábrica.':'Não foi possível carregar o avatar.');
 }finally{
  if(!file)option.textContent=name;
  menu.disabled=!actor;
  controls.forEach(b=>b.disabled=!actor);
 }
}
const costumeFile=$('#costumeFile');
$('#tryOn').onclick=()=>{
 if(characters.active||crossing||modes.paused||actor?.pose!=='idle'){
  say('Use o modelo de ensaio em pé e sem ficha ativa.');return;
 }
 costumeFile.click();
};
costumeFile.onchange=async()=>{
 const [file]=costumeFile.files;costumeFile.value='';
 if(!file||menu.disabled||characters.active||crossing||modes.paused)return;
 await switchModel(file);
 cv.focus({preventScroll:true});
};
menu.onchange=async()=>{if(characters.active){menu.value=selected;return}if(pending)say('');await switchModel();cv.focus({preventScroll:true})};
for(const button of document.querySelectorAll('[data-act]'))button.onclick=()=>{
 if(!actor||crossing||modes.paused)return;
 if(pending){stop();say('')}
 const name=button.dataset.act;
 if(name==='cast'&&characters.active){characters.open();return}
 const mayFly=!characters.active||characters.active.flight;
 if(!actor.command(name,{floor:flat(),flight:mayFly,ceiling:3.6})){
  say(flat()?'Conclua a ação, levante ou pouse primeiro.':'Procure um trecho plano.');return;
 }
 if(name==='run'||name==='rehearse')syncPace();
 else if(name==='aura')button.setAttribute('aria-pressed',String(actor.aura));
 else if(name!=='cast'||actor.pose!=='hover')stop();
 if(name==='cast')fx.spell();
 dismiss();
};
function follow(b){camera.follow=b;$('#follow').setAttribute('aria-pressed',String(b))}
function limit(){
 for(const [key,size,viewport] of [['x',1536,innerWidth],['y',1024,innerHeight]]){
  const b=Math.min(size/2,viewport/(2*camera.z));
  camera[key]=clamp(camera[key],b,size-b);
 }
}
function resize(){
 ratio=Math.min(devicePixelRatio||1,2);
 cv.width=innerWidth*ratio;cv.height=innerHeight*ratio;
 min=Math.min(innerWidth/1536,innerHeight/1024);
 max=Math.max(2.5,min*3);
 camera.z=clamp(Math.max(innerWidth/1520,Math.min(innerHeight/650,1.24)),min,max);
 limit();
}
function zoom(k,focus=[innerWidth/2,innerHeight/2]){
 const a=inverse(focus);
 camera.z=clamp(camera.z*k,min,max);
 const b=inverse(focus);
 camera.x+=a[0]-b[0];camera.y+=a[1]-b[1];limit();
}
function center(){
 follow(true);
 const [x,y]=screen(hero.pos);
 camera.x=x;camera.y=y-90;limit();
}
function dismiss(){panel.hidden=help.hidden=true;msg.textContent=''}
const visits=new Set();
function points(){return modes.locked?[]:area.id===0?clues:area.notes||[]}
function visited(i){return area.id===0?seen.has(i):visits.has(points()[i])}
function progress(){
 const list=points();
 $('#score').textContent=list.filter((_,i)=>visited(i)).length+' / '+list.length;
}
function examine(i){
 const c=points()[i];
 if(!c)return;
 if(dist(hero.pos,c.place)>1.15)return;
 if(actor.pose!=='idle'){say('Pouse ou levante antes de investigar.');return}
 showPanel(false);dismiss();hero.direction=c.face;
 if(area.id===0)seen.add(i);else visits.add(c);
 panel.querySelector('small').textContent=area.id===0?'Arquivo de Bleecker Street':area.name+' · '+area.landmark;
 panel.hidden=false;
 panel.querySelector('h2').textContent=c.name;
 panel.querySelector('p').textContent=c.story+(area.id===0&&seen.size===3?' As três pistas se encaixam. O endereço oculto é 177A, Bleecker Street.':'');
 activity(panel,area.id,i);
 progress();
 $('footer').querySelectorAll('button')[i].classList.add('done');
}
let area=room(0),streetZoom,pending=null,crossing=false;
const atlas=$('#atlas'),veil=$('#veil');
function publishScene(kind,value){
 if(!modes.directing||!chat.publish(kind,value)){
  say('Sem acesso à direção da sala ou sem conexão.',3500);return false;
 }
 say('Enviando para a sala…',2000);return true;
}
const sky=controlSky($,()=>{
 if(crossing||!actor||menu.disabled||!modes.directing)return false;
 fx.cancelMark();
 stop();dismiss();showPanel(false);return true;
},publishScene);
let light,posts=[],surfaces=[];
const civilians=streetLife($,say);
const fx=director($,{hero,civilians,publishScene,prepare(){
 if(crossing||!actor||menu.disabled||!modes.directing)return false;
 stop();dismiss();showPanel(false);drag=null;pointers.clear();return true;
}});
chat.listenScene((scene,ack,rtt)=>{
 if(scene!==undefined){
  // Translate server timestamps into this tab's monotonic clock.
  const now=performance.now()-Math.min(1000,(rtt||0)/2);
  const local=value=>value&&{...value,origin:now-(scene.now-value.start)};
  sky.receive(local(scene?.sky));fx.receive(local(scene?.fx));
 }
 if(ack)say(({ok:'Sala atualizada.',stale:'A cena mudou. Confira e tente novamente.',
  busy:'Aguarde a atualização em andamento.',denied:'Direção não autorizada.'})[ack]||'Ajuste de cena inválido.',3500);
});
const modes=gameModes($,{
 fx,location:()=>area,relocate,characters:()=>characters,
 halt(){
  stop();dismiss();showPanel(false);drag=null;pointers.clear();fx.dismiss();
  for(const dialog of [atlas,$('#sky')])if(dialog.open)dialog.close();
 },
 beforeOpen(){
  if(crossing||!actor||menu.disabled||fx.busy||atlas.open||$('#sky').open)return false;
  fx.cancelMark();stop();dismiss();showPanel(false);drag=null;pointers.clear();
  return true;
 },
 resume(){
  describeMode();describePoints();last=0;previous=performance.now();clock.reset(previous);
  say(!modes.locked?'Abra Bairros para viajar ou Modo para ver suas atividades.':'',3200);
  cv.focus({preventScroll:true});
 }
});
const outfits=wardrobe(modes.request);
chat.listenOutfits(outfits.sync);
const characters=characterPanel($,{
 modes,say,location:()=>area.id,
 ready:()=>actor?.pose==='idle'&&!crossing&&!menu.disabled,
 prepare(){
  if(!actor||crossing||menu.disabled||fx.busy||atlas.open||$('#sky').open)return false;
  stop();dismiss();fx.cancelMark();showPanel(false);drag=null;pointers.clear();
  return true;
 },
 async change(model,authorize){
  // Decode before binding. A failed download leaves the current avatar intact.
  const fresh=model===selected?actor:await loadModel(model).catch(()=>{throw Error('map')});
  if(crossing||modes.paused||actor.pose!=='idle')throw Error('blocked');
  await authorize();outfits.clearSelf();
  if(actor!==fresh)actor.release?.();
  menu.querySelector('[value="local"]')?.remove();
  stop();actor=fresh;menu.value=selected=model;
  actor.aura=false;actor.action=null;actor.rehearsal=false;
  $('[data-act="aura"]').setAttribute('aria-pressed','false');
  syncPace();previous=performance.now();
 },
 async perform(send,valid){
  if(!actor.ready||actor.busy||crossing||modes.paused)throw Error('blocked');
  const scope=modes.group,room=area;
  await send();
  if(!valid()||crossing||room!==area||scope!==modes.group||modes.paused)return;
  stop();actor.command('cast');fx.spell();
 },
 released(){
  outfits.clearSelf();
  stop();actor.aura=false;actor.action=null;actor.threat=0;
  $('[data-act="aura"]').setAttribute('aria-pressed','false');
  if(['hover','takeoff','land'].includes(actor.pose)){
   actor.z=0;actor.transition('idle');actor.animate(false,0);
  }
 },
 setThreat(value){actor.threat=value}
});
const hub=hubUI($,{chat,modes,characters,hero,stop,say,locate,actor:()=>actor,studio:showPanel});
function locate(id){
 const body=id?chat.crowd.people.get(id):hero,person=id?body?.actor:actor;
 if(!person)return null;
 const [u,v]=screen(body.pos),scale=camera.z;
 const [x,bottom]=view([u,v-person.z*ppm*C-fx.lift()]);
 const lying=['lie','lie_idle','get_up'].includes(person.pose);
 const h=(outfits.peek(id)?.height??person.model.meters)*ppm*C*scale;
 return {x,y:bottom-h*(lying?.4:person.pose.startsWith('sit')?.72:1),bottom,w:Math.max(15,h*(lying?.66:.31)),body};
}
let lastPick;
function pickPlayer([x,y]){
 const hits=[0,...chat.crowd.people.keys()].map(id=>({id,box:locate(id)}))
  .filter(({box:b})=>b&&Math.abs(x-b.x)<=b.w&&y>b.y-7&&y<=b.bottom+5)
  .sort((a,b)=>b.box.bottom-a.box.bottom||Math.abs(x-a.box.x)-Math.abs(x-b.box.x));
 if(!hits.length){lastPick=null;hub.hideMenu();return false}
 // Repeated taps cycle through overlapping characters at shared spawn points.
 const index=lastPick&&Math.hypot(x-lastPick.x,y-lastPick.y)<10&&performance.now()-lastPick.at<3500
  ?(hits.findIndex(h=>h.id===lastPick.id)+1)%hits.length:0;
 const {id,box}=hits[index];lastPick={id,x,y,at:performance.now()};stop();dismiss();
 if(id){
  const dx=hero.pos[0]-box.body.pos[0],dy=(box.body.pos[1]-hero.pos[1])/S;
  if(Math.hypot(dx,dy)>.01)hero.direction=(Math.round(Math.atan2(dx,dy)*4/Math.PI)+8)%8;
 }
 hub.menu(id,box);return true;
}
function cancelTrip(){
 pending?.cancel();pending=null;
}
function openAtlas(){
 if(modes.locked||!actor||menu.disabled||crossing)return;
 fx.cancelMark();
 stop();dismiss();showPanel(false);say('');
 const stops=$('#stops');
 stops.replaceChildren();
 $('#atlas h2').textContent=area.borough||'Manhattan';
 const ferry=area.links.some(l=>l.transport==='ferry');
 $('#guide').textContent=interior(area.id)?'Volte à rua para seguir a outro bairro.':
  ferry?'Escolha a balsa para cruzar o East River ou siga por terra.':'Escolha uma conexão ou entre no local abaixo.';
 // List direct passages first, followed by the first hop to each remote district.
 const origin=area.parent??area.id;
 const paths=new Map([[origin,null]]);
 for(const [current,first] of paths){
  const links=room(current).links;
  if(current===origin&&ferry)links.sort((a,b)=>Number(b.transport==='ferry')-Number(a.transport==='ferry'));
  for(const link of links){
   if(!interior(link.id)&&!paths.has(link.id))paths.set(link.id,first||link);
  }
 }
 for(const [id,first] of paths){
  const index=areas.findIndex(x=>x.id===id);
  const name=names[index],borough=areas[index].borough||'Manhattan';
  const b=document.createElement('button'),sub=document.createElement('span');
  const here=(area.parent??area.id)===id,link=area.links.find(l=>l.id===id);
  b.disabled=here||!link;b.dataset.area=id;
  if(here)b.setAttribute('aria-current','location');
  const boat=link?.transport==='ferry';
  if(boat)b.classList.add('ferry');
  sub.textContent=here?'Você está aqui':boat?'Balsa · '+link.street:link?.street||('Via '+first.name);
  if(borough!==(area.borough||'Manhattan'))sub.textContent=borough+' · '+sub.textContent;
  b.append(name,sub);b.onclick=()=>travel(link);stops.append(b);
 }
 const door=area.links.find(l=>l.icon==='⌂'||l.icon==='↩');
 $('#door').hidden=!door;
 if(door){
 $('#door').textContent=(interior(area.id)?'Voltar para ':'Entrar · ')+door.name;
 $('#door').onclick=()=>travel(door);
 }else{
  $('#door').onclick=null;
  $('#guide').textContent=area.landmark+' · '+(ferry
   ? (area.borough?'Escolha o desembarque em Manhattan.':'Pegue a balsa para Brooklyn ou siga por terra.')
   :'Escolha uma passagem para o bairro vizinho.');
 }
 atlas.showModal();stops.scrollTop=0;atlas.scrollTop=0;
}
$('#districts').onclick=openAtlas;
$('#atlas .close').onclick=()=>atlas.close();
function travel(link){
 if(modes.locked||!link||crossing||menu.disabled)return;
 atlas.close();
 if(!actor.ready||actor.pose!=='idle')return say('Levante ou pouse antes de atravessar.');
 if(!go(link.place,null,true))return;
 pending=prepare(link.id);
 say((link.transport==='ferry'?'Embarque para ':'A caminho de ')+link.name+'…',0);
}
function describeMode(){
 $('header small').textContent=(area.base?'Afiliação':area.borough||'Manhattan')+'  /  17 · '+modes.label;
}
function describe(){
 civilians.enter(area,interior(area.id),hero,points());
 const g=area.geometry;
 surfaces=g?[...g.floors,...(g.walks||[])]:[street,lane,...pavement];
 fx.setup(area,surfaces);
 // Existing masks use narrow, tall silhouettes for street lights.
 posts=g?g.masks.filter(([x,y,w,h])=>w<=26&&h>=190).map(([x,y,w,h])=>[x,y-h+34,(h-34)/169])
  :lamps.map(([x,y,k])=>[x,y-169*k,k]);
 describeMode();
 $('h1').textContent=area.name;
 cv.setAttribute('aria-label','Mapa de '+area.name+'. Toque para andar ou use as setas.');
 describePoints();
}
function describePoints(){
 const footer=$('footer'),list=points();
 footer.hidden=!list.length;
 footer.replaceChildren($('#score'));
 if(list.length)progress();
 list.forEach((c,i)=>{
  const b=document.createElement('button');b.textContent=c.name;b.title=c.name;
  b.classList.toggle('done',visited(i));b.onclick=()=>go(c.place,i);footer.append(b);
 });
}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
// Only preparation can select a starting district directly. During play a
// crossing still requires walking to the outgoing link and its return point.
async function relocate(id,scope,moderate,base){
 if(id===area.id&&!base&&!area.base){
  chat.room(id,scope,moderate);others=[];return;
 }
 const trip=prepare(id),next=trip.next;
 crossing=true;
 try{
  const texture=await trip.ready;
  if(!texture)throw Error('map');
  if(base){
   next.name=base;next.base=true;next.links=[];
   const c=texture.getContext('2d');
   c.save();c.fillStyle='#102333';c.fillRect(564,406,408,55);
   c.strokeStyle='#deb96c';c.strokeRect(564,406,408,55);
   c.font='bold 22px Georgia';c.textAlign='center';c.fillStyle='#ffe7a6';
   c.fillText(base,768,442,383);c.restore();
  }
  actor.transition('idle');actor.z=0;
  installRoom(next,texture,interior(id)?[768,818]:next.entry??next.north??spawn,scope,moderate);
 }catch(error){
  if(area!==next){useRoom(area.geometry);trip.cancel()}
  throw Error('map');
 }finally{crossing=false}
}
function installRoom(next,texture,target,scope='free',moderate=modes.moderate){
 useRoom(next.geometry);
 if(!target||!allowed(target))throw Error('portal');
 texture.style.cssText='position:fixed;top:0;left:0;transform-origin:0 0;pointer-events:none;will-change:transform;width:1536px;height:1024px';
 texture.setAttribute('aria-hidden','true');
 cv.before(texture);
 const old=map;map=texture;mapTransform='';release(old);
 if(interior(next.id)){if(!interior(area.id))streetZoom=camera.z;camera.z=clamp(innerHeight/1040,min,max)}
 else if(interior(area.id))camera.z=clamp(streetZoom,min,max);
 area=next;roomMasks=area.geometry?maskRoom():null;hero.pos=target.slice();hero.moving=false;
 actor.animate(false,0);mesh=null;info.hidden=!debug;
 chat.room(area.id,scope,moderate);others=[];describe();center();draw(performance.now());
}
async function arrive(){
 const trip=pending;pending=null;
 const {next}=trip;
 const link=area.links.find(l=>l.id===next.id);
 if(!link||dist(hero.pos,link.place)>.1||actor.pose!=='idle'){
  trip.cancel();say('Aproxime-se da passagem.');return;
 }
 stop();drag=null;pointers.clear();
 const ferry=link.transport==='ferry';
 crossing=true;
 document.body.classList.add('travel');
 document.querySelectorAll('body > :not(#veil)').forEach(e=>e.inert=true);
 let ok=false;
 try{
  const [texture]=await Promise.all([trip.ready,fx.passage(veil,next,ferry,pause)]);
  if(!texture)throw Error('map');
  const target=next.links.find(l=>l.id===area.id).place;
  installRoom(next,texture,target);ok=true;
 }catch{
  if(area!==next){useRoom(area.geometry);trip.cancel()}
 }finally{
  document.body.classList.remove('travel');
  document.querySelectorAll('body > :not(#veil)').forEach(e=>e.inert=false);
  crossing=false;last=0;previous=performance.now();clock.reset(previous);cv.focus({preventScroll:true});
  say(ok?'':'Falha na travessia. Abra Bairros para tentar de novo.',4500);
  if(ok)fx.arrival();
 }
}
function drawLinks(z){
 for(const link of area.links){
  const [x,y]=screen(link.place);
  ctx.save();ctx.translate(x,y);ctx.scale(1/z,1/z);
  const ferry=link.transport==='ferry';
  ctx.strokeStyle=ferry?'#9cdeff':'#94eed9';ctx.lineWidth=1.8;
  ctx.beginPath();ctx.ellipse(0,0,17,8,0,0,Math.PI*2);ctx.stroke();
  if(dist(link.place,hero.pos)>1){
   circle(0,-24,15,ferry?'#082d4a':'#0a2227ee');ctx.stroke();
   ctx.font='bold 18px system-ui';ctx.textAlign='center';ctx.fillStyle=ferry?'#d3f3ff':'#b4ffea';
   ctx.fillText(link.icon,0,-18);
   if(ferry){
    ctx.font='600 12px system-ui';
    const width=link.labelWidth??=Math.ceil(ctx.measureText(link.name).width)+16;
    ctx.fillStyle='#082d4a';ctx.fillRect(-width/2,-60,width,20);
    ctx.fillStyle='#e6f8ff';ctx.fillText(link.name,0,-46);
   }
  }
  ctx.restore();
 }
}
function maskRoom(){
 const masks=[];
 for(const [x,y,w,h] of area.geometry.masks){
  const tree=w>50;
  const points=h<60?[[-w,0],[-w,-h],[w,-h],[w,0]]:tree?[[-7,0],[-8,-79],[-w,-136],[-w,-189],[-20,-h],[34,-h+11],[w,-182],[w,-123],[11,-85],[8,0]]:
   [[-w*.65,0],[-w*.65,-18],[-5,-35],[-5,-h+39],[-w,-h+26],[0,-h],[w,-h+26],[5,-h+39],[5,-35],[w*.65,-18],[w*.65,0]];
  masks.push({x,y,w,h,points:points.map(([u,v])=>[x+u,y+v])});
 }
 return masks;
}

function go(p,i=null,portal=false){
 if(!actor||menu.disabled||crossing||modes.paused)return;
 if(pending){stop();say('')}
 if(i!==null&&actor.pose==='hover'){say('Pouse antes de investigar.');return}
 if(innerWidth<650)showPanel(false);
 const start=performance.now();
 clock.reset(start);
 routeTime='';routeStart=null;
 dismiss();task=null;
 if(portal)hero.route=passage(hero.pos,p)??[];
 if(portal ? !hero.route.length : !hero.go(p)){hero.route=[];say('Passagem bloqueada');return}
 routeStart=start;task=i;follow(true);cv.focus({preventScroll:true});return true;
}
$('#plus').onclick=()=>zoom(1.22);
$('#minus').onclick=()=>zoom(1/1.22);
$('#follow').onclick=center;
$('#fit').onclick=()=>{follow(false);camera.z=min;limit()};
$('#mesh').onclick=()=>{debug=!debug;meterStart=null;info.hidden=!debug;$('#mesh').setAttribute('aria-pressed',String(debug))};
$('#help').onclick=()=>{showPanel(false);panel.hidden=true;msg.textContent='';help.hidden=!help.hidden};
$('aside button').onclick=$('#helpbox button').onclick=dismiss;
const point=e=>[e.clientX,e.clientY];
cv.onpointerdown=e=>{
 cv.focus();cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));
 drag={start:point(e),pan:pointers.size>1};
 if(pointers.size===2)touchGap=gap();
};
function gap(){const [a,b]=[...pointers.values()];return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))}
cv.onpointermove=e=>{
 const prev=pointers.get(e.pointerId);
 if(!prev||!drag)return;
 const [x,y]=point(e);pointers.set(e.pointerId,[x,y]);
 if(Math.hypot(x-drag.start[0],y-drag.start[1])>5)drag.pan=true;
 if(!drag.pan)return;
 follow(false);
 if(pointers.size===2){const g=gap();zoom(g/touchGap);touchGap=g}
 else {camera.x-=(x-prev[0])/camera.z;camera.y-=(y-prev[1])/camera.z;limit()}
};
cv.onpointercancel=e=>{pointers.delete(e.pointerId);drag=null};
cv.onpointerup=e=>{
 pointers.delete(e.pointerId);
 if(drag&&!drag.pan){
  const p=inverse(point(e));
  if(fx.place(p)||pickPlayer(point(e))){drag=null;return}
  const exit=!modes.locked&&area.links.find(l=>{const [x,y]=screen(l.place);return Math.hypot((x-p[0])*camera.z,Math.max(0,Math.abs((y-p[1])*camera.z-12)-12))<21})
   ||!modes.locked&&area.links.find(l=>{
    if(!l.labelWidth||dist(l.place,hero.pos)<=1)return false;
    const [x,y]=screen(l.place);
    return Math.abs((x-p[0])*camera.z)<=l.labelWidth/2&&Math.abs((y-p[1])*camera.z-50)<=10;
   });
  if(exit){travel(exit);drag=null;return}
  const idx=points().findIndex(({pin})=>Math.hypot(pin[0]-p[0],pin[1]-p[1])*camera.z<25);
  if(idx>=0)go(points()[idx].place,idx);
  else go(pick(p));
 }
 if(!pointers.size)drag=null;
};
cv.onwheel=e=>{e.preventDefault();follow(false);zoom(Math.exp(-e.deltaY*.001),point(e))};
const controls=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
addEventListener('keydown',e=>{
 if(e.target.closest?.('input,textarea,select,#mobile18,#residentMenu,#conversation,#talk'))return;
 if(e.key==='Escape')hub.hideMenu();
 if(crossing||characters.visible||modes.busy||!modes.running||fx.busy||atlas.open||$('#sky').open||!actor||menu.disabled||e.target===menu||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='KeyP'){characters.open();return}
 if(e.code==='KeyG'){modes.open();return}
 if(e.code==='KeyF'){if(modes.directing)fx.open();return}
 if(modes.paused)return;
 if(e.code==='KeyM'){openAtlas();return}
 if(controls.includes(e.code)){
  if(pending){stop();say('')}
  e.preventDefault();
  if(keys.has(e.code))return;
  updateMotion(performance.now());
  keys.add(e.code);routeStart=null;routeTime='';hero.route=[];dismiss();follow(true);task=null;
 }else if(e.code==='KeyE'){
  const exit=!modes.locked&&area.links.find(l=>dist(hero.pos,l.place)<.65);
  if(exit){travel(exit);return}
  const i=points().findIndex(c=>dist(hero.pos,c.place)<=1.15);
  if(i>=0)examine(i);else say('Aproxime-se da passagem ou abra Bairros.');
 }else if(e.code==='Escape'){fx.cancelMark();stop();dismiss();showPanel(false);say('')}
});
addEventListener('keyup',e=>{
 if(keys.has(e.code)){updateMotion(performance.now());keys.delete(e.code)}
});
addEventListener('blur',()=>keys.clear());
document.addEventListener('visibilitychange',()=>{
 keys.clear();
 const now=performance.now();
 if(document.hidden)pausedAt=now;
 else {
  if(routeStart!==null&&pausedAt!==null)routeStart+=now-pausedAt;
  pausedAt=null;
 }
 clock.reset(document.hidden?undefined:now);
 last=0;previous=undefined;
});
addEventListener('resize',resize);
const held=(k,l)=>Number(keys.has(k)||keys.has(l));
let map=new Image(),roomMasks=null;
let mapTransform='';
map.alt='';
map.style.cssText='position:fixed;top:0;left:0;transform-origin:0 0;pointer-events:none;will-change:transform';
cv.style.position='relative';
cv.before(map);
map.src=new URL('../v2/village.webp',import.meta.url);

function circle(x,y,r,fill){
 ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
}
function polygon(pts){
 ctx.beginPath();for(const [x,y] of pts)ctx.lineTo(x,y);ctx.closePath();
}
// Restore only pixels inside the object's silhouette, relative to its physical base.
const masks=lamps.map(([x,y,k])=>({x,y,w:24,points:[
 [-16,0],[-13,-21],[-7,-33],[-4,-144],[-10,-153],[-14,-188],[-4,-201],[0,-215],[5,-201],[15,-188],[11,-154],[4,-144],[6,-40],[12,-26],[16,0]
].map(([a,b])=>[x+a*k,y+b*k])}));
masks.push({x:414,y:494,w:33,points:[[385,493],[401,462],[403,361],[396,317],[437,310],[417,397],[416,465],[434,495]]},
 {x:605,y:635,w:55,points:[[570,630],[593,596],[579,483],[555,381],[605,350],[619,488],[642,617],[641,637]]},
 {x:846,y:713,w:45,points:[[831,704],[836,627],[850,625],[870,571],[870,553],[887,553],[888,583],[855,678],[855,710]]},
 {x:977,y:737,w:50,points:[[950,724],[955,648],[967,644],[985,585],[984,563],[1005,564],[1003,600],[977,680],[976,727]]},
 ...[[815,702],[1000,727]].map(([x,y])=>({x,y,w:26,points:[[-12,0],[-10,-13],[-23,-50],[0,-64],[22,-50],[10,-13],[13,0]].map(([a,b])=>[a+x,b+y])})));
function drawHero(t,person=actor,body=hero,local=true){
 const [x,y]=screen(body.pos),xyz=world(body.pos,height(body.pos)+person.z);
 const look=local?(characters.active?outfits.visible(0):null):outfits.visible(body.seat);
 person.visualMeters=look?.height;
 const meters=person.visualMeters??person.model.meters;
 const [u,v]=project(xyz),size=meters*ppm*C;
 castShadow(ctx,light,x,y,size,person.z);
 ctx.fillStyle=person.z?'#1d0c1b66':'#1d0c1baa';ctx.beginPath();
 ctx.ellipse(x,y,size*.28,size*.105,-.08,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#ffdc8b';ctx.lineWidth=1.5/camera.z;ctx.stroke();
 sprite(ctx,person,body.direction,u,v-fx.lift(),size,t,look?.skin);
 if(local&&!studio.hidden&&!menu.disabled){
  preview.clearRect(0,0,432,328);
  const lying=['lie','lie_idle','get_up'].includes(person.pose);
  sprite(preview,actor,body.direction,216,lying?211:266,lying?181:199,t,look?.skin);
  const text=(person.rehearsal&&person.state==='walk'?'Ensaio':person.action?(person.state==='idle'?'':labels[person.state]+' + ')+labels[person.action]:labels[person.state])+' · '+directions[body.direction]+' · '+meters.toFixed(2).replace('.',',')+' m';
  if(state.textContent!==text)state.textContent=text;
  const label=person.pose==='hover'||person.pose==='takeoff'?'Pousar':'Decolar';
  if(flight.textContent!==label)flight.textContent=label;
 }
 occlude(body,x,y,size);
}
function drawCivilian(t,n){
 const [x,y]=screen(n.pos),size=n.profile.meters*ppm*C;
 const [u,v]=view([x,y]),margin=size*camera.z;
 if(u < -margin||v < -margin||u>innerWidth+margin||v>innerHeight+margin*1.7)return;
 castShadow(ctx,light,x,y,size);
 ctx.fillStyle='#1d0c1b75';ctx.beginPath();
 ctx.ellipse(x,y,size*.26,size*.078,0,0,Math.PI*2);ctx.fill();
 paintPerson(ctx,n,x,y,size,t,light.reduced);
 occlude(n,x,y,size);
}
function occlude(body,x,y,size){
 for(const m of roomMasks??masks){
  if(body.pos[1]>=m.y||Math.abs(x-m.x)>m.w+size||y<m.y-(m.h??230))continue;
  ctx.save();polygon(m.points);ctx.clip();
  const left=m.x-m.w,top=m.y-(m.h??235);
  ctx.drawImage(map,left,top,2*m.w,(m.h??235)+5,left,top,2*m.w,(m.h??235)+5);
  ctx.restore();
 }
}
// Keep simulation and collisions independent of visibility. Only skip painting.
const visibleActors=[];
// Measure callbacks separately from intentional paint throttling. The first
// callback after a pause starts a new window instead of counting the pause.
let meterStart=null,callbacks=0,paints=0,longest=0,reading='',paintCost=0;
function measureFrame(now,repaint,gap){
 if(meterStart===null||gap===null){
  meterStart=now;callbacks=paints=longest=0;reading='Medindo…';paintCost=0;
  return;
 }
 callbacks++;
 if(repaint)paints++;
 longest=Math.max(longest,gap);
 const elapsed=now-meterStart;
 if(elapsed<990)return;
 const fps=Math.round(1000*paints/elapsed),raf=Math.round(1000*callbacks/elapsed);
 reading=fps+' FPS · rAF '+raf+'/s · intervalo máx. '+Math.round(longest)+' ms';
 meterStart=now;callbacks=paints=longest=0;
}
function sortVisible(){
 const z=camera.z,x=innerWidth/(2*z)+Math.abs(shakeX)/z,y=innerHeight/(2*z)+Math.abs(shakeY)/z;
 visibleActors.length=0;
 for(const body of others){
  const span=(outfits.peek(body.seat)?.height??body.actor.model.meters)*ppm*C*2;
  if(Math.abs(body.pos[0]-camera.x)>x+span)continue;
  const dy=body.pos[1]-camera.y;
  // Conservative allowance for staircase height, flight, effects and shadows.
  if(dy<-y-span||dy>y+span+(body.actor.z+1.7)*ppm*C+Math.abs(fx.lift()))continue;
  visibleActors.push(body);
 }
 for(const body of civilians.list)visibleActors.push(body);
 return visibleActors.sort((a,b)=>a.pos[1]-b.pos[1]);
}
function draw(t){
 const z=camera.z;
 [shakeX,shakeY]=fx.tremor();
 light=sky(t/1000,interior(area.id));
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,innerWidth,innerHeight);
 ctx.save();ctx.translate(...view([0,0]));ctx.scale(z,z);
 const [ox,oy]=view([0,0]);
 const transform='translate3d('+ox+'px,'+oy+'px,0) scale('+z+')';
 if(transform!==mapTransform){map.style.transform=transform;mapTransform=transform}
 groundLight(ctx,light,area,surfaces,map,posts);
 civilians.water(ctx,light);
 fx.under(ctx,map,camera);
 if(debug){
  if(!mesh){
   mesh=document.createElement('canvas');mesh.width=1536;mesh.height=1024;
   const g=mesh.getContext('2d');
   for(const p of cells.values()){const [x,y]=screen(p);g.fillStyle=height(p)>.14?'#ffd972bb':'#61ffe08a';g.fillRect(x-2,y-2,4,4)}
   for(const [x,y,w,h] of area.geometry?.solids??solids){g.fillStyle='#ff3059b0';g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
  }
  ctx.drawImage(mesh,0,0);
  const xyz=world(hero.pos,height(hero.pos)+actor.z).map(n=>n.toFixed(2));
  const text=kind(hero.pos)+' · XYZ '+xyz.join(' / ')+' m · 35°'+routeTime+
   ' · '+reading+' · desenho '+paintCost.toFixed(1)+' ms · '+chat.metrics();
  if(info.textContent!==text)info.textContent=text;
 }
 if(hero.route.length){
  ctx.save();ctx.beginPath();ctx.moveTo(...screen(hero.pos));
  for(const p of hero.route)ctx.lineTo(...screen(p));
  ctx.setLineDash([4/z,6/z]);ctx.lineWidth=2/z;ctx.strokeStyle='#ffe4aabf';ctx.stroke();
  circle(...screen(hero.route.at(-1)),5/z,'#ffdf9d');ctx.restore();
 }
 if(!fx.presenting&&!modes.locked)drawLinks(z);
 let here=false;
 const crowd=sortVisible();
 for(const peer of crowd){
  if(!here&&peer.pos[1]>hero.pos[1]){drawHero(t);here=true}
  if(peer.profile)drawCivilian(t,peer);
  else drawHero(t,peer.actor,peer,false);
 }
 if(!here)drawHero(t);
 lighting(ctx,light,1536,1024,posts);
 fx.over(ctx);
 ctx.save();ctx.setTransform(ratio,0,0,ratio,0,0);
 weather(ctx,light,innerWidth,innerHeight);
 ctx.restore();
 if(!fx.presenting)points().forEach(({pin},i)=>{
  ctx.save();ctx.translate(...pin);ctx.scale(1/z,1/z);
  ctx.translate(0,Math.sin(t*.002+i)*2);
  const color=visited(i)?'#92edd2':'#ffda92';
  circle(0,0,15,'#15121dea');ctx.strokeStyle=color;ctx.lineWidth=1.4;ctx.stroke();
  ctx.fillStyle=color;ctx.font='bold 16px Georgia';ctx.textAlign='center';ctx.fillText(visited(i)?'✓':i+1,0,5);
  ctx.restore();
 });
 ctx.restore();
 chat.anchor(locate);hub.draw(ctx,t);
}
let last=0,paint=-Infinity;
function updateMotion(now){
 if(crossing)return;
 const x=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),y=held('KeyS','ArrowDown')-held('KeyW','ArrowUp');
 const dt=previous===undefined?0:Math.max(0,(now-previous)/1000);
 previous=now;
 const ready=actor.ready;
 actor.advance(dt,x||y||hero.route.length);
 hero.speed=actor.speed;
 const start=hero.pos;
 if(!ready||!actor.ready){clock.reset(now);hero.moving=false}
 else clock.advance(now,x,y);
 actor.animate(hero.moving,hero.pos===start?0:dist(start,hero.pos),start,hero.pos);
 if(!hero.route.length&&routeStart!==null){
  routeTime=' · '+((now-routeStart)/1000).toFixed(2).replace('.',',')+' s';
  routeStart=null;
  if(pending){void arrive();return}
  if(task!==null){examine(task);task=null}
 }
}
function frame(t){
 requestAnimationFrame(frame);
 if(document.hidden||crossing||!modes.running)return;
 const now=performance.now();
 const gap=last?now-last:null;
 const dt=gap===null?0:gap/1000;
 last=now;
 const active=chat.active()||actor.busy||hero.moving||hero.route.length||keys.size||pointers.size;
 if(!modes.paused)updateMotion(now);else{previous=now;clock.reset(now)}
 if(crossing)return;
 fx.advance(dt);
 others=chat.step(hero,actor,now,dt);
 if(!modes.paused)civilians.advance(dt,hero,actor,others,light,fx.danger);
 const oldX=camera.x,oldY=camera.y;
 if(camera.follow){
  const [u,v]=screen(hero.pos),alpha=1-Math.exp(-dt*8);
  const offset=!studio.hidden&&innerWidth<600?Math.min(88,innerWidth*.225):0;
  camera.x+=(u-offset/camera.z-camera.x)*alpha;camera.y+=(v-actor.z*ppm*C-camera.y-55/camera.z)*alpha;limit();
 }
 // Keep the camera responsive while limiting stationary map repaints.
 const settling=Math.abs(camera.x-oldX)+Math.abs(camera.y-oldY)>.05;
 const interval=active||settling?(others.length>=20?15:0):fx.active?32:civilians.list.some(n=>n.moving)?40:80;
 const repaint=now-paint>=interval;
 if(debug)measureFrame(now,repaint,gap);
 if(repaint){
  const before=debug?performance.now():0;
  draw(t);paint=now;
  if(debug)paintCost+=(performance.now()-before-paintCost)*.1;
 }
}
alignGardenPavement();
resize();center();
Promise.all([map.decode(),switchModel()]).then(()=>{
 build();describe();draw(performance.now());say('');
 $('#modeButton').disabled=$('#persona').disabled=false;
 modes.open();requestAnimationFrame(frame);
}).catch(()=>say('Não foi possível carregar o mapa. Reabra o Mundo de Batalha.',0));
