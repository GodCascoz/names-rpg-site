// Two instances of the real parent broker, with an in-memory transport only.
import assert from 'node:assert/strict';
import {setTimeout as pause} from 'node:timers/promises';
import {connect} from '../../assets/ny-lab/v5/link.js';
globalThis.location={search:'?ensaio='+'0'.repeat(32)};
const channels=new Set(), seats=new Map(), messages=[];
const room=n=>'t'+'0'.repeat(32)+'-'+n;
const present=name=>[...channels].filter(c=>c.name===name&&c.meta);
const sync=name=>present(name).forEach(c=>c.handlers.sync());
function broadcast(name,event,payload){
 for(const c of channels)if(c.name===name)c.handlers[event]?.({payload});
}
function session(me){
 const client={
  rpc(method,{op,place,item}){
   assert.equal(method,'ny_lab_social_v5');
   return {abortSignal:async()=>{
    await pause(10);
    if(op==='join')seats.set(me,place);
    assert.equal(seats.get(me),place);
    if(op==='leave')seats.delete(me);
    if(op==='history')return {data:messages.filter(m=>m.place===place)};
    if(op==='say'){
     const data={...item,peer:me,id:messages.length+1,place};
     messages.push(data);broadcast('ny5:'+place,'social',data);return {data};
    }
    return {data:{me,peers:[...seats.keys()].filter(p=>seats.get(p)===place)}};
   }};
  },
  channel(name,opts){
   assert.ok(opts.config.private);
   const c={name,handlers:{},
    on(_,filter,cb){this.handlers[filter.event]=cb;return this},
    subscribe(cb){channels.add(c);queueMicrotask(()=>cb('SUBSCRIBED'))},
    presenceState(){return {all:present(name).map(p=>p.meta)}},
    async track(meta){this.meta=meta;sync(name);return 'ok'},
    async send({event,payload}){assert.equal(name,'ny5:'+seats.get(me)+':'+me);broadcast(name,event,payload);return 'ok'}
   };return c;
  },
  async removeChannel(c){channels.delete(c);if(c.meta)sync(c.name)}
 };
 const inbox=[];
 let port,area=0;
 const close=connect({addEventListener(_,fn){fn()},contentWindow:{
  postMessage(_,target,[p]){port=p;p.onmessage=m=>inbox.push(m.data)}
 }},client);
 const send=(type,data)=>port.postMessage({type,data,area});
 return {inbox,send,go(id){area=id;send('room')},close(){close();port.close()}};
}
const a=session('a'),b=session('b');
async function until(test,label){
 for(let i=0;i<120;i++){if(test())return;await pause(20)}
 assert.fail(label);
}
const last=(s,type)=>s.inbox.findLast(m=>m.type===type)?.data;
try{
 a.go(0);b.go(0);
 await until(()=>[a,b].every(s=>last(s,'status')==='Online · 2'),'join');
 assert.equal(seats.get('a'),room(0));
 a.send('motion',{seq:1});
 b.send('say',{body:'Teste local'});
 await until(()=>last(a,'event')?.peer==='b'&&last(b,'motion')?.peer==='a','delivery');
 assert.equal(last(b,'motion').packet.seq,1);
 b.go(1);
 await until(()=>[a,b].every(s=>last(s,'status')==='Online · 1'),'separation');
 assert.deepEqual(last(b,'history'),[]);
 a.send('say',{body:'Apenas na sala inicial'});
 await until(()=>last(a,'sent')?.id===2,'ack');
 assert.ok(!b.inbox.some(m=>m.data?.id===2));
 b.go(0);
 await until(()=>last(b,'history')?.length===2&&last(a,'status')==='Online · 2','rejoin');
 assert.equal(last(b,'history')[1].body,'Apenas na sala inicial');
}finally{a.close();b.close()}
await pause(40);
assert.equal(channels.size,0);assert.equal(seats.size,0);
console.log('OK · two local brokers, presence, movement, chat, isolation, history, cleanup');
