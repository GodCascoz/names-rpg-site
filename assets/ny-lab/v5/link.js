// Lives in the authenticated parent. Only this broker has the Discord session.
// Private motion topics bind sender identity to RLS, not to packet fields.
export function connect(frame,client){
 const {port1:port,port2}=new MessageChannel();
 const ticket=crypto.randomUUID();
 const test=new URLSearchParams(location.search).get('ensaio');
 const prefix=/^[a-f0-9]{32}$/.test(test)?'t'+test+'-':'';
 let current,closed=false,retry,backoff=900;
 const emit=(type,data)=>{if(!closed)port.postMessage({type,data,area:current?.area})};
 const valid=s=>!closed&&s===current&&s.alive;
 async function call(s,op,item={}){
  const {data,error}=await client.rpc('ny_lab_social_v5',{op,ticket,place:prefix+s.area,item})
    .abortSignal(AbortSignal.timeout(8500));
  if(error||!data)throw Error(error?.code||'network');
  return data;
 }
 function drop(s){
  if(!s?.alive)return;
  s.alive=false;
  clearInterval(s.pulse);clearTimeout(s.refresh);
  for(const ch of s.channels.values())client.removeChannel(ch).catch(()=>{});
  s.channels.clear();
 }
 function failed(s,err){
  if(!valid(s))return;
  drop(s);emit('status',err?.message==='limit'?'Limite de sessões':'Reconectando…');
  if(s.area>=8&&err?.message==='42501'){
   emit('status','Conversa indisponível');return;
  }
  retry=setTimeout(()=>{if(!closed&&s===current)start(s.area)},backoff);
  backoff=Math.min(15000,backoff*2);
 }
 function subscribe(s,key,channel,onReady){
  s.channels.set(key,channel);
  channel.subscribe(async status=>{
   if(!valid(s)||s.channels.get(key)!==channel)return;
   if(status==='SUBSCRIBED'){
    try{await onReady?.()}catch(e){failed(s,e)}
   }else if(['CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(status))failed(s);
  });
 }
 function refresh(s){
  if(!valid(s))return;
  clearTimeout(s.refresh);
  s.refresh=setTimeout(()=>sync(s,'peers'),200);
 }
 async function sync(s,op){
  if(!valid(s))return;
  const serial=++s.serial;
  try{
   const roster=await call(s,op);
   if(!valid(s)||serial!==s.serial)return;
   const live=new Set(Object.values(s.room.presenceState()).flat().map(x=>x.peer));
   const peers=roster.peers.filter(id=>id!==s.me&&live.has(id));
   for(const [id,ch] of s.channels){
    if(id==='room'||id===s.me||peers.includes(id))continue;
    s.channels.delete(id);client.removeChannel(ch).catch(()=>{});
   }
   for(const peer of peers){
    if(s.channels.has(peer))continue;
    const ch=client.channel(s.topic+':'+peer,{config:{private:true}})
     .on('broadcast',{event:'motion'},({payload})=>{
      if(valid(s)&&s.channels.get(peer)===ch)emit('motion',{peer,packet:payload});
     });
    subscribe(s,peer,ch);
   }
   s.count=peers.length+1;
   emit('roster',{peers,me:s.me});
   if(s.ready)emit('status','Online · '+s.count);
  }catch(e){failed(s,e)}
 }
 async function start(area){
  clearTimeout(retry);drop(current);
  const s=current={area,alive:true,pending:[],channels:new Map(),serial:0,count:1,topic:'ny5:'+prefix+area};
  emit('status','Conectando…');
  try{
   const joined=await call(s,'join');
   if(!valid(s))return;
   if(!joined.me)throw Error(joined.error);
   s.me=joined.me;
   const ch=s.room=client.channel(s.topic,{config:{private:true,presence:{key:s.me}}})
    .on('presence',{event:'sync'},()=>refresh(s))
    .on('broadcast',{event:'social'},({payload})=>{if(valid(s)){if(s.ready)emit('event',payload);else s.pending.push(payload)}});
   subscribe(s,'room',ch,async()=>{
    if(await ch.track({peer:s.me})!=='ok')throw Error('presence');
    if(!valid(s))return;
    const pub=s.pub=client.channel(s.topic+':'+s.me,{config:{private:true,broadcast:{self:false}}});
    subscribe(s,s.me,pub,async()=>{
     const rows=await call(s,'history');
     if(!valid(s))return;
     s.ready=true;backoff=900;emit('history',rows);
     for(const m of s.pending.splice(0))emit('event',m);
     clearInterval(s.pulse);s.pulse=setInterval(()=>sync(s,'pulse'),20000);
     await sync(s,'peers');
    });
   });
  }catch(e){failed(s,e)}
 }
 port.onmessage=async({data:m})=>{
  if(closed||!m)return;
  if(m.type==='room'&&Number.isInteger(m.area)&&m.area>=0&&m.area<16){
   if(m.area!==current?.area)start(m.area);
   return;
  }
  const s=current;
  if(!s||!valid(s)||!s.ready||s.area!==m.area)return;
  if(m.type==='motion'){
   const now=performance.now();
   if(s.count<2||now-(s.last??-Infinity)<Math.max(245,1000*s.count*s.count/60))return;
   s.last=now;
   try{if(await s.pub.send({type:'broadcast',event:'motion',payload:m.data})!=='ok')failed(s)}catch(e){failed(s,e)}
   return;
  }
  if(!['say','remove','history'].includes(m.type)||s.busy)return;
  s.busy=true;
  try{
   const data=await call(s,m.type,m.data);
   if(valid(s))emit(data.error?'error':m.type==='history'?'older':m.type==='say'?'sent':'event',data);
  }catch(e){failed(s,e)}finally{s.busy=false}
 };
 frame.addEventListener('load',()=>{
  if(!closed)frame.contentWindow.postMessage('ny5:port','*',[port2]);
 },{once:true});
 return ()=>{
  closed=true;clearTimeout(retry);port.close();drop(current);
  if(current)call(current,'leave').catch(()=>{});
 };
}
