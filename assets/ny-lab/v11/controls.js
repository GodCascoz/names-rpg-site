import {climates,periods,environment} from './atmosphere.js';

// Local to the isolated frame. No profile, chat or persistent world writes.
export function controlSky($,open){
 const panel=$('#sky'),button=$('#skyButton'),time=$('#period'),mode=$('#climate');
 const power=$('#power'),life=$('#life'),still=$('#still'),sound=$('#thunder');
 const status=$('#skyStatus'),level=$('#powerLabel');
 for(const p of periods)time.add(new Option(p,p));
 for(const c of [...climates,'Inverno'])mode.add(new Option(c,c));
 const settings={};
 let audio,noise,source,lastStorm=-1;
 function hush(){
  if(source){source.stop();source=null}
 }
 function update(){
  Object.assign(settings,{period:time.value,climate:mode.value,intensity:+power.value,life:life.checked,still:still.checked});
  power.disabled=mode.value==='Limpo';
  level.textContent=power.value+'%';
  sound.disabled=mode.value!=='Tempestade';
  if(sound.disabled||!sound.checked||!settings.intensity)hush();
 }
 function reset(){
  time.value='Dia';mode.value='Limpo';power.value='75';
  life.checked=still.checked=sound.checked=false;update();
 }
 reset();
 panel.oninput=update;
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
 function rumble(){
  if(!noise||audio.state!=='running')return;
  hush();
  const low=audio.createBiquadFilter(),amp=audio.createGain(),now=audio.currentTime;
  low.type='lowpass';low.frequency.value=145;
  amp.gain.setValueAtTime(0,now);
  amp.gain.linearRampToValueAtTime(.003*settings.intensity,now+.13);
  amp.gain.exponentialRampToValueAtTime(.0001,now+1.97);
  source=audio.createBufferSource();source.buffer=noise;
  source.connect(low).connect(amp).connect(audio.destination);source.start();
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
 $('#resetSky').onclick=reset;
 button.onclick=()=>{if(open())panel.showModal()};
 panel.onclose=()=>$('canvas').focus({preventScroll:true});
 return (seconds,indoor)=>{
  const e=environment(settings,seconds,indoor);
  const label=indoor?'Interior · clima suspenso':e.period+' · '+e.climate;
  if(status.textContent!==label){status.textContent=label;button.title='Ambiente · '+label}
  if(indoor)hush();
  if(!document.hidden&&sound.checked&&e.climate==='Tempestade'&&e.strength&&seconds%13>=1&&seconds%13<1.5){
   const id=Math.floor(seconds/13);
   if(lastStorm!==id){lastStorm=id;rumble()}
  }
  return e;
 };
}
