// Simulate a lost reply, a late reply, hidden tabs and a revoked grant.
// Only the clock and the RPC response are replaced.
import assert from 'node:assert/strict';
import {stream,pack,unpack} from '../../../assets/ny-lab/v17/stream.js';
const packet=seq=>({seq,avatar:'axio',at:[710,825],to:null,d:6,z:0,pose:'idle',speed:0,aura:false});
assert.deepEqual(unpack(pack(packet(3))),packet(3));
let clock=100,token=0;
const timers=new Map();
globalThis.document=new EventTarget();
Object.defineProperty(globalThis,'performance',{value:{now:()=>clock}});
globalThis.setTimeout=(fn,ms)=>{timers.set(++token,{fn,ms});return token};
globalThis.clearTimeout=t=>timers.delete(t);
function visibility(hidden){
 document.hidden=hidden;document.dispatchEvent(new Event('visibilitychange'));
}
async function tick(){
 assert.equal(timers.size,1);
 const [[key,{fn,ms}]]=timers;
 timers.delete(key);clock+=ms;await fn();
 return ms;
}
const calls=[],delivered=[],failures=[];
const result={peers:[22],updates:[[22,pack(packet(7))]],after:15,events:[{id:1}],ack:null,full:false};
let mode='ok',resolve;
const s=stream({rpc:async item=>{
 calls.push(structuredClone(item));
 if(mode==='wait')return new Promise(ok=>{resolve=ok});
 if(mode!=='ok')throw Error(mode);
 return {...result,ack:item.pose?.[0]};
},deliver:x=>delivered.push(x),fail:e=>{failures.push(e.message);s.close()}});
await tick();assert.equal(calls[0].join,true);
s.sample(packet(1));s.sample(packet(2));mode='lost';
await tick();assert.equal(calls[1].pose[0],2);
assert.equal(calls[1].after,15);assert.equal(calls[1].known[22],7);
mode='ok';assert.equal(await tick(),900);
assert.deepEqual(calls[1],calls[2]);
s.retrySeat(22,7);
visibility(true);clock+=15000;s.sample(packet(3));assert.equal(timers.size,0);
visibility(false);mode='wait';const pending=tick();
s.sample(packet(4));s.sample(packet(5));assert.equal(timers.size,0);
resolve({...result,ack:3});await pending;
assert.deepEqual(calls[3].known,{});
mode='ok';await tick();assert.equal(calls[4].pose[0],5);
mode='42501';await tick();
assert.deepEqual(failures,['42501']);assert.equal(timers.size,0);
const handlers={rpc:async()=>new Promise(ok=>{resolve=ok}),deliver:()=>assert.fail('late'),fail:e=>failures.push(e.message)};
const late=stream(handlers),response=tick();
late.close();resolve(result);await response;assert.equal(timers.size,0);
const old=stream(handlers);
visibility(true);clock+=36000;visibility(false);old.close();
assert.deepEqual(failures,['42501','expired']);
assert.equal(timers.size,0);assert.equal(delivered.length,4);
console.log('OK · perda, repetição, lote pendente, suspensão, expiração, revogação e encerramento');

// A publication survives a lost reply but cannot be replaced or replayed
// against a new version when a different director has edited the room.
const sent=[];
const pipe=stream({rpc:async item=>{
 sent.push(structuredClone(item));
 if(sent.length===2)throw Error('lost');
 return {...result,scene:{rev:item.sceneCmd?4:3},sceneAck:item.sceneCmd?'ok':undefined};
},deliver:()=>{},fail:()=>assert.fail('unexpected disconnect')});
await tick();
assert.ok(pipe.publish({kind:'fx',value:null}));
assert.equal(pipe.publish({kind:'sky',value:null}),false);
await tick();assert.equal(sent[1].sceneCmd.base,3);
await tick();assert.deepEqual(sent[2].sceneCmd,sent[1].sceneCmd);
await tick();assert.equal(sent[3].sceneRev,4);assert.ok(!sent[3].sceneCmd);
pipe.close();assert.equal(timers.size,0);
console.log('OK · reconexão de cena, comando único e revisão confirmada');

// An invalid cache response must never reuse another snapshot or advance chat.
const sentHub=[],got=[];
const room=stream({rpc:async item=>{
 sentHub.push({...item});
 const n=sentHub.length;
 if(n===2)throw Error('lost');
 const hub={rosterTag:n<4?'a':'b',roster:n===1||n===5?[{seat:n}]:null,whispers:[]};
 if(n>=6){delete hub.rosterTag;hub.roster=[{seat:n}]}
 return {...result,after:n,hub};
},deliver:x=>got.push(x.hub.roster[0].seat),fail:e=>failures.push(e.message)});
await tick();
for(let i=0;i<6;i++){room.refresh();await tick()}
assert.deepEqual(got,[1,1,5,6,7]);
assert.deepEqual(sentHub.map(r=>r.rosterTag),[undefined,'a','a','a',undefined,'b',undefined]);
assert.equal(sentHub[4].after,3);
room.close();
assert.equal(timers.size,0);
console.log('OK · presença condicional, perda, recuperação e servidor anterior');
