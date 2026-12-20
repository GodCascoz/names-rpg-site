// Test-only adapter. Never imported from the site.
export const isDiscord=()=>true;
export function createRecordsClient(){
 const sent=[],topics=new Map(),me='local';
 let n=0,room='0',rows=[],seq=0,id=0;
 const inject=(name,event,payload)=>topics.get(name)?.events[event]?.({payload});
 const peers=()=>Array.from({length:n},(_,i)=>'peer'+i);
 window.sim={
  sent,
  load(count){
   n=count-1;
   topics.get('ny5:'+room).events.sync();
  },
  burst(){
   const tick=++seq;
   peers().forEach((peer,i)=>{
    inject('ny5:'+room+':'+peer,'motion',{seq:tick,d:6,speed:3.15,at:[660+i%10*24,790+Math.floor(i/10)*12],to:[940,830],pose:'idle',aura:false,z:0,avatar:['axio','morrigan','axoloteu'][i%3]});
    this.chat(peer);
   })
  },
  chat(peer){
   const row={id:++id,peer,mode:'fala',avatar:'axio',style:0,body:'Simulação '+peer};
   rows.push(row);inject('ny5:'+room,'social',row);
  },
  cut(){topics.get('ny5:'+room).status('CHANNEL_ERROR')},
  count(){return topics.size}
 };
 return {
  auth:{getSession:async()=>({data:{session:{user:{id:'test'}}}}),getUser:async()=>({data:{user:{id:'test'}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},
  rpc(method,p){return {abortSignal:async()=>{
   if(method==='ny_lab_v1')return {data:{version:1,uid:'test',access:'omega',ttl:60,briefing:'Teste'}};
   if(p.op==='join'&&room!==p.place){room=p.place;n=0;rows=[]}
   if(p.op==='history')return {data:rows.filter(m=>m.id<(p.item.before??Infinity)).slice(-60)};
   if(p.op==='say'){
    const msg={...p.item,peer:me,id:++id};
    rows.push(msg);inject('ny5:'+room,'social',msg);return {data:msg};
   }
   if(p.op==='remove'){rows=rows.filter(m=>m.id!==p.item.id);return {data:{removed:p.item.id}}}
   return {data:{me,peers:[me,...peers()]}};
  }}},
  channel(name,opts){
   if(opts.config.private!==true)throw Error('public channel');
   const ch={name,events:{},on(_,f,fn){this.events[f.event]=fn;return this},
    subscribe(cb){this.status=cb;queueMicrotask(()=>cb('SUBSCRIBED'))},
    presenceState:()=>({here:[me,...peers()].map(peer=>({peer}))}),track:async()=>'ok',send:async m=>{sent.push({name,...m});return 'ok'}};
   topics.set(name,ch);return ch;
  },
  async removeChannel(ch){topics.delete(ch.name)}
 };
}
