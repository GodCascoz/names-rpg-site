import {climates,periods,environment} from './atmosphere.h18.js?rev=84d0e7d';

// Room settings overlay the local defaults. Sound and motion stay on this device.
export function controlSky($,open,publishScene){
 const panel=$('#sky'),button=$('#skyButton'),time=$('#period'),mode=$('#climate');
 const power=$('#power'),life=$('#life'),still=$('#still'),sound=$('#thunder');
 const status=$('#skyStatus'),level=$('#powerLabel');
 for(const p of periods)time.add(new Option(p,p));
 for(const c of [...climates,'Inverno'])mode.add(new Option(c,c));
 const settings={};
 let audio,noise,source,lastStorm=-1,shared=null,preview=false;
 const release=$('#releaseSky');
 let local;
 function restoreLocal(){
  if(local){[time.value,mode.value,power.value]=local;update()}
 }
 $('#publishSky').onclick=()=>{
  const {period,climate,intensity}=settings;
  if(publishScene('sky',{period,climate,intensity})){restoreLocal();panel.close()}
 };
 release.onclick=()=>{if(publishScene('sky',null)){restoreLocal();panel.close()}};
 function hush(){
  if(source){source.stop();source=null}
 }
 function update(){
  Object.assign(settings,{period:time.value,climate:mode.value,intensity:+power.value,life:life.checked,still:still.checked});
  power.disabled=mode.value==='Limpo';
  level.textContent=power.value+'%';
  sound.disabled=(shared&&!preview?shared.climate:mode.value)!=='Tempestade';
  if(sound.disabled||!sound.checked||!(shared&&!preview?shared:settings).intensity)hush();
 }
 function reset(){
  time.value='Dia';mode.value='Limpo';power.value='75';
  life.checked=still.checked=sound.checked=false;update();
 }
 reset();
 panel.oninput=e=>{
  if(panel.open&&[time,mode,power].includes(e.target))preview=true;
  update();
 };
 sound.onchange=async()=>{
  if(!sound.checked)return;
  try{
   audio??=new AudioContext();
   await audio.resume();
   if(!noise){
    noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   }
  }catch{sound.checked=false;$('#audioNote').textContent='Áudio indisponível.'}
 };
 function rumble(intensity){
  if(!noise||audio.state!=='running')return;
  hush();
  const low=audio.createBiquadFilter(),amp=audio.createGain(),now=audio.currentTime;
  low.type='lowpass';low.frequency.value=145;
  amp.gain.setValueAtTime(0,now);
  amp.gain.linearRampToValueAtTime(.003*intensity,now+.13);
  amp.gain.exponentialRampToValueAtTime(.0001,now+1.97);
  source=audio.createBufferSource();source.buffer=noise;
  source.connect(low).connect(amp).connect(audio.destination);source.start();
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
 $('#resetSky').onclick=reset;
 button.onclick=()=>{
  if(!open())return;
  local=[time.value,mode.value,power.value];
  if(shared){
   time.value=shared.period;mode.value=shared.climate;power.value=shared.intensity;update();
  }
  panel.showModal();
 };
 panel.onclose=()=>{
  if(shared)restoreLocal();
  local=null;preview=false;update();$('canvas').focus({preventScroll:true});
 };
 function render(seconds,indoor){
  const remote=shared&&!preview;
  if(remote)seconds=Math.max(0,seconds-shared.origin/1000);
  const e=environment(remote?{...settings,...shared}:settings,seconds,indoor);
  const label=indoor?'Interior · clima suspenso':e.period+' · '+e.climate;
  if(status.textContent!==label){status.textContent=label;button.title='Ambiente · '+label}
  if(indoor)hush();
  if(!document.hidden&&sound.checked&&e.climate==='Tempestade'&&e.strength&&seconds%13>=1&&seconds%13<1.5){
   const id=Math.floor(seconds/13);
   if(lastStorm!==id){lastStorm=id;rumble(e.strength*100)}
  }
  return e;
 }
 render.receive=value=>{
  if(shared?.rev===value?.rev)return;
  if(shared&&panel.open)restoreLocal();
  shared=value;preview=false;lastStorm=-1;hush();
  release.disabled=!shared;
  $('#roomWeather').textContent=shared?'Sala · '+shared.period+' · '+shared.climate+' · '+shared.intensity+'%':'Clima local';
  update();
 };
 return render;
}
