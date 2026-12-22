// Lives in the authenticated parent. Only this broker has the Discord session.
// The room RPC binds motion to the signed-in account and its current ticket.
import {stream} from '../v17/stream.h18.js?rev=afaed6b';
import {roster} from '../v16/roster.h18.js?rev=afaed6b';
export function connect(frame,client,role,uid){
 const {port1:port,port2}=new MessageChannel();
 const ticket=crypto.randomUUID();
 const {port1:control,port2:remote}=new MessageChannel();
 const characters=roster(client,uid,()=>control.postMessage({type:'revoked'}));
 // Only the private parent can supply the ticket, room, approved sheet or ability.
 async function power(item){
  const s=current;
  if(!s||!valid(s)||!s.ready||s.busy||item.area!==s.area||item.scope!==s.scope)throw Error('offline');
  const payload=characters.message('power',item);
  if(!payload)throw Error('stale');
  s.busy=true;
  try{
   const event=await call(s,'power',payload);
   if(!valid(s))return {error:'moved'};
   if(event.error)return event;
   emit('event',event);
   return {ok:true};
  }finally{s.busy=false}
 }
 control.onmessage=async({data:m})=>{
  if(closed||!Number.isSafeInteger(m?.seq))return;
  let result;
  try{
   if(m.op==='outfit'){
    const s=current,{seat,version}=m.item||{};
    if(!s||!valid(s)||!s.ready||!Number.isSafeInteger(seat)||!version||
       !s.roster?.some(p=>p.seat===seat&&p.outfit===version))throw Error('offline');
    const {data,error}=await client.rpc('ny_lab_avatar18',{
     op:'read',ticket,place:s.scope+':'+s.area,item:{seat,version}
    }).abortSignal(AbortSignal.timeout(8500));
    result=valid(s)&&!error?data:{error:'denied'};
   }else if(m.op==='hub'){
    const s=current,{op,...item}=m.item||{};
    if(!valid(s)||!s.ready||!['friend','accept','decline','dm','messages','profile','whisper','duet','joinFx','rejectFx','memory','inventory','offer','exchange','cancel','card'].includes(op))throw Error('offline');
    const {data,error}=await client.rpc('ny_lab_hub18',{op,item,ticket,place:s.scope+':'+s.area}).abortSignal(AbortSignal.timeout(8000));
    result=valid(s)&&!error?data:{error:'denied'};
    if(valid(s)&&!['profile','messages','inventory'].includes(op))s.stream.refresh();
   }else if(m.op==='power')result=await power(m.item);
   else if(['sheets','sheet','equip','demo'].includes(m.op)){
    result=await characters.request(m.op,m.item||{},!!current&&current.scope!=='free');
    if(['equip','demo'].includes(m.op))current?.stream?.refresh();
   }else{
   const {data,error}=await client.rpc('ny_lab_direct_v15',{op:m.op,item:m.item||{}})
    .abortSignal(AbortSignal.timeout(8500));
   if(!error)result=data;
   }
  }catch(e){result={error:['locked','offline','stale'].includes(e.message)?e.message:'network'}}
  if(!closed)control.postMessage({seq:m.seq,result:result||{error:'denied'}});
 };
 let current,closed=false,retry,backoff=900;
 const emit=(type,data)=>{if(!closed)port.postMessage({type,data,area:current?.area,scope:current?.scope})};
 const valid=s=>!!s&&!closed&&s===current&&s.alive;
 async function call(s,op,item={}){
  const linked=op==='say'&&characters.equipped;
  const fn=s.scope==='free'&&['power','say','remove'].includes(op)?'ny_lab_hub18':linked||['history','read','remove','power'].includes(op)?'ny_lab_persona_v16':'ny_lab_social_v15';
  if(linked)item=characters.message(op,item);
  const {data,error}=await client.rpc(fn,{op,ticket,place:s.scope+':'+s.area,item})
    .abortSignal(AbortSignal.timeout(8500));
  if(error||!data)throw Error(error?.code||'network');
  if(data.error==='stale')characters.invalidate();
  return data;
 }
 function drop(s){
  if(!s?.alive)return;
  s.alive=false;
  s.stream?.close();
 }
 function failed(s,err){
  if(!valid(s))return;
  drop(s);
  if(err?.message==='42501'){emit('status','Conversa indisponível');return}
  emit('status',err?.message==='limit'?'Limite de sessões':'Reconectando…');
  retry=setTimeout(()=>{if(!closed&&s===current)start(s.area,s.scope)},backoff);
  backoff=Math.min(15000,backoff*2);
 }
 function start(area,scope){
  clearTimeout(retry);drop(current);
  const s=current={area,scope,alive:true,ready:false};
  emit('status','Conectando…');
  s.stream=stream({
   async rpc(item,signal){
    const identity=characters.identity;
    if(item.join||identity!==s.identity){item.identity=identity;item.hub=true}
    const {data,error}=await client.rpc('ny_lab_sync_hub18',{ticket,place:scope+':'+area,item}).abortSignal(signal);
    if(error||!data)throw Error(error?.code||'network');
    s.identity=identity;return data;
   },
   deliver(batch){
    if(!valid(s))return;
    s.ready=true;backoff=900;
    if(batch.hub)s.roster=batch.hub.roster;
    emit('batch',batch);
   },
   fail:err=>failed(s,err)
  });
 }
 port.onmessage=async({data:m})=>{
  if(closed||!m)return;
  if(m.type==='room'&&Number.isInteger(m.area)&&m.area>=0&&m.area<25){
   if(!/^(free|(session|team):[a-f0-9-]{36})$/.test(m.scope))return;
   if(m.area!==current?.area||m.scope!==current.scope||!current.alive)start(m.area,m.scope);
   return;
  }
  const s=current;
  if(!s||!valid(s)||!s.ready||s.area!==m.area||s.scope!==m.scope)return;
  if(m.type==='retrySeat'){
   if(Number.isSafeInteger(m.data?.id))s.stream.retrySeat(m.data.id,m.data.seq);
   return;
  }
  if(m.type==='publish'){
   if(!s.stream.publish(m.data))emit('sceneBusy');
   return;
  }
  if(m.type==='motion'){s.stream.sample(m.data);return}
  if(!['say','remove','history'].includes(m.type)||s.scope==='free'&&m.type==='history')return;
  if(s.busy){emit('error',{error:'slow'});return}
  s.busy=true;
  try{
   const data=await call(s,m.type,m.data);
   if(valid(s))emit(data.error?'error':m.type==='history'?'older':m.type==='say'?'sent':'event',data);
  }catch(e){failed(s,e)}finally{s.busy=false}
 };
 frame.addEventListener('load',()=>{
  if(!closed){
   frame.contentWindow.postMessage('ny5:port','*',[port2]);
   frame.contentWindow.postMessage({type:'ny15:control',role},'*',[remote]);
  }
 },{once:true});
 const disconnect=()=>{
  characters.close();closed=true;clearTimeout(retry);port.close();control.close();drop(current);
  if(current)call(current,'leave').catch(()=>{});
 };
 disconnect.recheck=characters.recheck;
 return disconnect;
}
