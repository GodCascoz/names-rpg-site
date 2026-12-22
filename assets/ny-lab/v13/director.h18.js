import {people,paintPerson} from '../v12/portraits.h18.js?rev=afaed6b';
import {screen,pick} from '../v2/district.h18.js?rev=84d0e7d';
import {disasters,sites,calamity} from './calamity.h18.js?rev=84d0e7d';
import {effectsAudio} from './rumble.h18.js?rev=84d0e7d';
import {starfield} from './space.js';
import {damagePath,under,over} from './optics.h18.js?rev=84d0e7d';

// Location palettes belong to the visual pass. They never create destinations.
function palette(area){
 if(area.id>=4&&area.id<=7)return ['#d68d60','#fff2bb'];
 if([8,24].includes(area.id))return ['#48bddf','#d2ffff'];
 if([14,15,18,23].includes(area.id))return ['#62e4bf','#ffeca5'];
 if([11,12,13,20].includes(area.id))return ['#cd85ff','#ffdeae'];
 return ['#edac56','#fff3ab'];
}
const accents={space:['#84cbff','#e5adff'],hex:['#ff5287','#ffcade'],damage:['#ff772c','#ffdc78']};

export function director($,{prepare,hero,civilians,publishScene}){
 const ui=$('#fx'),film=$('#cinema'),mark=$('#markFx'),sky=starfield($('#universe'));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),still=$('#still');
 const mode=$('#look'),mix=$('#mix'),quality=$('#detail'),duration=$('#spanFX');
 const story=$('#storyType'),copy=$('#copyFX'),person=$('#whoFX'),button=$('#fxButton');
 const magic=$('#magicFX'),travel=$('#travelFX'),cameo=$('#cameoFX');
 const sound=$('#soundFX'),audio=effectsAudio(sound,$('#soundStatus'));
 const disaster=name=>name==='damage'||Object.hasOwn(disasters,name);
 const publish=$('#publishFX'),pin=$('#markRoomFX'),release=$('#releaseFX');
 mode.onchange=()=>{
  const allowed=disaster(mode.value);
  $('#applyFX').textContent=allowed?'Prévia no cenário':'No avatar';
  publish.disabled=pin.disabled=!allowed;
 };
 mode.onchange();
 const quiet=()=>reduced.matches||still.checked;
 const seen=new Set();
 let room,floors,state=null,shot=0,marking=false,seconds=0,slow=0,cooldown=0,scenario=null;
 let shared=null;
 const cancelMark=()=>{mark.hidden=true;marking=false};
 function clear(){
  audio.stop();state=null;cancelMark();sky(false);
  button.setAttribute('aria-pressed','false');
 }
 function begin(point,spell=false,theme=null,remote=null){
  clear();
  const name=theme||mode.value;
  const fixed=!!point||disaster(name);
  const ground=point?pick(point):hero.pos.slice();
  const [x,y]=point||screen(ground);
  state={mode:name,ground,fixed,x,y,power:0,mix:Number(mix.value)/100,
   age:0,span:theme?12:spell?3:Number(duration.value),colors:accents[name]||palette(room),
   paths:disaster(name)?damagePath(floors,x,y):null};
  if(remote)Object.assign(state,{origin:remote.origin,mix:remote.mix/100,span:remote.span});
  if(state.paths)state.sites=sites(state);
  button.setAttribute('aria-pressed','true');
 }
 function send(point){
  if(!disaster(mode.value))return;
  const [x,y]=point||screen(hero.pos);
  return publishScene('fx',{mode:mode.value,x,y,mix:+mix.value,span:+duration.value});
 }
 publish.onclick=()=>{if(send())ui.close()};
 pin.onclick=()=>{ui.close();mark.hidden=false;marking='room'};
 release.onclick=()=>{if(publishScene('fx',null))ui.close()};
 function receive(value){
  if(shared?.rev===value?.rev)return;
  shared=value;release.disabled=!value;
  $('#roomEffect').textContent=value?'Sala · '+(disasters[value.mode]||'Destruição')+' · '+value.mix+'%':'Nenhum efeito compartilhado';
  if(!value){if(state?.origin!=null)clear();return}
  begin([value.x,value.y],false,value.mode,value);
 }
 function restore(){
  clear();
  if(shared)begin([shared.x,shared.y],false,shared.mode,shared);
 }
 function setup(area,surfaces){
  clear();room=area;floors=surfaces;
  $('#fxPlace').textContent=area.name+' · '+(area.borough||'Manhattan');
 }
 function eventPulse(){
  if(shared)restore();
  else if(scenario?.theme&&room.parent==null)begin(null,false,scenario.theme);
 }
 function configure(config){
  clear();scenario=config;eventPulse();
 }
 function introduce(text,title,place){
  play('mode',text,null,{title,place});
 }
 function open(){
  if(!room||!prepare())return;
  cancelMark();ui.showModal();ui.scrollTop=0;
 }
 button.onclick=open;
 $('#fx .close').onclick=()=>ui.close();
 ui.onclose=()=>{if(!film.open)$('#gameView').focus({preventScroll:true})};
 $('#applyFX').onclick=()=>{begin();ui.close()};
 $('#pointFX').onclick=()=>{ui.close();mark.hidden=false;marking=true};
 $('#markFx button').onclick=cancelMark;
 $('#clearFX').onclick=()=>{restore();ui.close()};
 mix.oninput=()=>{$('#powerFX').textContent=mix.value+'%'};
 mix.oninput();
 for(const p of people)person.add(new Option(p.name+' · '+p.age+' anos',p.id));
 story.onchange=()=>{$('#whoLabel').hidden=story.value!=='card';copy.setCustomValidity('')};
 copy.oninput=()=>{
  copy.setCustomValidity('');
  $('#countFX').textContent=copy.value.length+' / 200';
 };
 $('#resetFX').onclick=()=>{
  restore();mode.value='cosmic';mode.onchange();sound.checked=false;$('#soundStatus').textContent='';mix.value=80;mix.oninput();quality.value='auto';duration.value=0;
  magic.checked=travel.checked=cameo.checked=false;story.value='intro';story.onchange();
  copy.value='';copy.oninput();person.value='0';seen.clear();
 };
 function play(type,text,p,caption=null){
  if(film.open)return;
  const picture=$('#cameo'),art=picture.getContext('2d');
  picture.hidden=!p;
  if(p){
   art.clearRect(0,0,260,460);
   paintPerson(art,{profile:p,direction:0},130,448,430,0,true);
  }
  film.dataset.kind=caption?scenario.kind:'';
  if(caption)film.style.setProperty('--mode-color',scenario.accent);
  $('#cinema small').textContent=caption?scenario.label+' · '+caption.place:p?room.name+' · '+p.age+' anos':type==='intro'?'Nova York · '+(room.borough||'Manhattan'):room.name;
  const title=$('#cinema h2');
  title.hidden=!p&&type==='story';
  title.textContent=caption?caption.title:p?p.name:room.name;
  $('#cinema p').textContent=text||(!p?room.landmark||'':'');
  shot=Math.max(p?4.5:4,1.8+text.length/14);
  film.style.setProperty('--length',shot+'s');
  film.classList.toggle('quiet',quiet());
  document.body.classList.add('rolling');
  film.showModal();
  $('#cinema article').scrollTop=0;
 }
 function finish(){
  shot=0;document.body.classList.remove('rolling');
  if(film.open)film.close();
  $('#gameView').focus({preventScroll:true});
 }
 $('#skipFX').onclick=finish;
 film.oncancel=e=>{e.preventDefault();finish()};
 $('#showFX').onclick=()=>{
  const text=copy.value.trim().slice(0,200);
  if(story.value==='story'&&!text){
   copy.setCustomValidity('Escreva a narração antes de reproduzir.');copy.reportValidity();return;
  }
  // A civil can be introduced explicitly or by a whole name in a narration.
  let p;
  if(story.value==='card')p=people[Number(person.value)];
  if(story.value==='story'){
   const words=text.normalize('NFC').toLocaleLowerCase('pt-BR').split(/[^\p{L}]+/u);
   p=people.find(n=>words.includes(n.name.toLocaleLowerCase('pt-BR')));
  }
  ui.close();play(story.value,text,p);
 };
 function arrival(){
  eventPulse();
  if(!cameo.checked||!civilians.list.length||seen.has(room.id))return;
  seen.add(room.id);play('card','',civilians.list[0].profile);
 }
 // Skipping the title never skips texture decoding or the destination checks.
 function passage(veil,next,ferry,normal){
  const cinematic=travel.checked||!!scenario;
  veil.dataset.kind=scenario?.kind||'';
  veil.classList.toggle('ferry',ferry&&!cinematic);
  veil.classList.toggle('cue',cinematic);veil.classList.toggle('quiet',quiet());
  if(!cinematic){
   veil.textContent=ferry?room.name+' → '+next.name:next.landmark?next.name+' · '+next.landmark:next.name;
   return normal(ferry&&!quiet()?1050:210);
  }
  const card=document.createElement('div'),from=document.createElement('small'),to=document.createElement('b');
  const skip=document.createElement('button');
  from.textContent=scenario?(scenario.theme?scenario.label:scenario.title)+'   /   '+(ferry?'East River':room.name):
   ferry?'East River · '+room.name:room.name+'   /   Nova York';
  to.textContent=next.name;skip.textContent='Pular';
  veil.style.setProperty('--accent',scenario?.accent||palette(next)[0]);
  veil.dataset.way=ferry?'river':room.parent!=null||next.parent!=null?'door':'street';
  card.append(from,to,document.createElement('span'));veil.replaceChildren(card,skip);
  return new Promise(resolve=>{
   function done(){clearTimeout(timer);skip.disabled=true;skip.textContent='Carregando…';resolve()}
   const timer=setTimeout(done,1750);
   skip.onclick=done;skip.focus({preventScroll:true});
  });
 }

 function advance(dt){
  // Accumulate only visible frames. A long tab suspension cannot replay a cue.
  const delta=Math.min(dt,.25);
  if(shot>0){
   shot-=delta;
   if(shot<=0)finish();
  }
  if(shared?.span&&performance.now()-shared.origin>=shared.span*1000)receive(null);
  if(!state)return;
  const s=state;
  s.age=s.origin==null?s.age+delta:Math.max(0,(performance.now()-s.origin)/1000);
  if(s.span&&s.age>=s.span){restore();return}
  if(!s.fixed){
   [s.x,s.y]=screen(hero.pos);
  }
  const calm=quiet();
  s.t=calm?2:s.age;
  s.power=s.mix*(calm?1:Math.min(1,s.age*3,s.span?(s.span-s.age)*3:1));
  if(s.sites)audio.play(s);
  slow=Math.min(9,Math.max(0,slow+(dt>.043?1:-.2)));
  if(slow>=7)cooldown=seconds+6;
  seconds+=delta;
  s.eco=quality.value==='eco'||(quality.value==='auto'&&(innerWidth<690||seconds<cooldown));
 }
 return {
  setup,arrival,passage,advance,open,cancelMark,configure,introduce,receive,
  narrate(text){play('story',text)},
  dismiss(){cancelMark();if(ui.open)ui.close();if(film.open)finish()},
  get busy(){return ui.open||film.open},
  get presenting(){return film.open},
  get active(){return !!state},
  get danger(){return state?.sites?state.ground:null},
  spell(){if(magic.checked)begin(null,true)},
  place(p){
   if(!marking)return false;
   if(p[0]<0||p[0]>1536||p[1]<0||p[1]>1024)return true;
   if(marking==='room'){cancelMark();send(p)}else begin(p);
   return true;
  },
  tremor(){
   if(!state?.sites||quiet())return [0,0];
   const strength={damage:3,quake:6,seaquake:5,tsunami:2,eruption:4,meteors:3,hurricane:1}[state.mode];
   const power=state.power*strength*(.24+.76*Math.pow(.5+.5*Math.cos(state.t*4),3));
   return [Math.sin(45*state.t)*power,Math.cos(34*state.t)*power*.62];
  },
  lift(){return state?.mode==='space'?state.power*(10+Math.sin(state.t*2)*5):0},
  under(c,map,camera){
   if(!state)return;
   if(state.mode==='space')sky(true,state.t,camera,state.eco,state.power);
   if(state.sites)calamity(c,state);
   under(c,state,map,camera);
  },
  over(c){if(!state?.sites||state.mode==='damage')over(c,state)}
 };
}
