// Synthesized, opt-in sound. A single reusable context, no audio downloads.
export function effectsAudio(toggle,note){
 let audio,noise,source,gain,filter,last=-1;
 function stop(){
  if(source){source.stop();source.disconnect();source=null}
  last=-1;
 }
 toggle.onchange=async()=>{
  if(!toggle.checked){stop();return}
  try{
   audio??=new AudioContext();
   await audio.resume();
   if(!noise){
    noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    filter=audio.createBiquadFilter();filter.type='lowpass';
    gain=audio.createGain();filter.connect(gain).connect(audio.destination);
   }
   note.textContent='';
  }catch{toggle.checked=false;note.textContent='Som de cena indisponível.'}
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 window.addEventListener('pagehide',stop);
 function play(s){
  if(!toggle.checked||!noise||document.hidden||audio.state!=='running')return;
  if(!source){
   source=audio.createBufferSource();source.buffer=noise;source.loop=true;
   source.connect(filter);source.start();gain.gain.value=0;
  }
  if(s.age-last<.08)return;
  last=s.age;
  const wind=['tsunami','seaquake','hurricane'].includes(s.mode);
  const fire=['damage','eruption'].includes(s.mode);
  const pulse=Math.pow(.5+.5*Math.cos(s.age*(wind?2:5)),4);
  const crack=fire&&Math.random()<.22;
  filter.frequency.setTargetAtTime(crack?1550:wind?370+pulse*420:95+90*pulse,audio.currentTime,.035);
  gain.gain.setTargetAtTime(s.power*(wind?.09:crack?.14:.19)*(1+.73*pulse),audio.currentTime,.06);
 }
 return {play,stop};
}
