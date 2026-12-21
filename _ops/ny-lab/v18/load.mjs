// One DB connection, ticket, identity and actual v17 client scheduler per participant.
import {preview} from './stage.mjs';
import {lab} from './lab.mjs';
import {stream} from '../../../assets/ny-lab/v17/stream.js';
import {setMaxListeners} from 'node:events';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
globalThis.document=new EventTarget();
setMaxListeners(60,document);
const now=()=>performance.now();
const size=value=>Buffer.byteLength(JSON.stringify(value));
const p95=xs=>xs.length?Math.round(xs.sort((a,b)=>a-b)[Math.ceil(xs.length*.95)-1]*10)/10:null;
const round=n=>Math.round(n*100)/100;
const elapsed=8000;
const hub=process.argv.includes('--social');
await lab(async({db,client})=>{
 // Synthetic accounts in the disposable cluster only.
 if(hub)await db.query("update public.profiles set rank='admin'");
 for(const count of [1,10,25,50]){
  const users=await Promise.all(Array.from({length:count},(_,i)=>client(i+1)));
  const streams=[],seen=users.map(()=>new Map()),speeches=new Set(),totals=[],rtt=[],errors=[];
  const stamps=new Map(),online=new Set(),updates=[],chats=new Map();
  assert.equal(new Set(users.map(u=>u.c.processID)).size,count);
  let rosterBytes=0,poseBytes=0,rosters=0,pulses=0;
  let seq=0,bytes=0,down=0,timer,begin=Infinity,end=Infinity,completed=0;
  const stats=async()=>(await db.query("select coalesce(sum(total_time),0) as ms,coalesce(sum(calls),0)::int as n from pg_stat_user_functions where funcname=$1",[hub?'ny_lab_sync_hub18':'ny_lab_sync_v17'])).rows[0];
  const initial=await stats();
  const sample=()=>{
   ++seq;stamps.set(seq,now());
   for(const [i,s] of streams.entries())s.sample({seq,avatar:['axio','axoloteu','morrigan'][i%3],
    at:[660+(i%10)*15+Math.sin(seq/5)*24,790+Math.floor(i/10)*12],to:null,d:6,z:0,pose:'idle',speed:3.15,aura:false});
  };
  try{
   users.forEach((user,i)=>streams.push(stream({
    async rpc(item){
     const t=now(),result=hub?await user.call('ny_lab_sync_hub18',{ticket:user.ticket,place:'free:0',item}):await user.sync(item);
     completed++;
     if(t>=begin&&t<end){
      down+=size(result);
      poseBytes+=size(result.updates);
      if(result.hub)pulses++;
      if(result.hub?.roster){rosters++;rosterBytes+=size(result.hub.roster)}
      rtt.push(now()-t);
      bytes+=size({ticket:user.ticket,place:'free:0',item})+size(result);
     }
     return result;
    },
    deliver({peers,updates:poses,events}){
     if(peers.length===count-1)online.add(i);
     for(const [seat,p] of poses){
      const t=stamps.get(p[0]);
      if(t>=begin&&t<end)totals.push(now()-t);
      if((seen[i].get(seat)||0)>=p[0])errors.push('duplicate or reversed pose');
      seen[i].set(seat,p[0]);
     }
     for(const e of events)if(chats.has(e.body)){
      const key=i+':'+e.id;
      if(speeches.has(key))errors.push('duplicate chat');
      speeches.add(key);
      if(i!==0)updates.push(now()-chats.get(e.body));
     }
    },fail:e=>errors.push(e.message)
   })));
   sample();timer=setInterval(sample,180);
   await wait(3350);
   assert.equal(online.size,count,'room convergence');
   begin=now();end=begin+elapsed;
   for(let k=0;k<3;k++){
    if(k)await wait(2300);
    const body='Teste '+count+' / '+k;
    chats.set(body,now());
    const item={body,mode:'fala',style:0,avatar:'axio'};
    const chat=hub?await users[0].call('ny_lab_hub18',{ticket:users[0].ticket,place:'free:0',op:'say',item}):await users[0].social('say',item);
    assert.ok(chat.id);
   }
   await wait(Math.max(0,end-now()));
   clearInterval(timer);
   await wait(count===1?2900:2100);
   assert.deepEqual(errors,[]);
   assert.equal(speeches.size,count*3);
   for(const peers of seen){
    assert.equal(peers.size,count-1);
    for(const last of peers.values())assert.equal(last,seq);
   }

  }finally{
   clearInterval(timer);
   for(const s of streams)s.close();
   await Promise.all(users.map(async u=>{await u.social('leave');await u.close()}));
  }
  assert.equal((await db.query('select count(*)::int n from ny_lab.frame17')).rows[0].n,0);
  let final=await stats();
  for(let i=0;i<10&&final.n-initial.n<completed;i++){await wait(100);final=await stats()}
  assert.equal(final.n-initial.n,completed);
  console.log({count,rpcPerSec:round(rtt.length*1000/elapsed),rpcP95:p95(rtt),motionP95:p95(totals),
   chatP95:p95(updates),totalKiBps:round(bytes*1000/1024/elapsed),outKiBps:round(down*1000/1024/elapsed),
   rosterKiBps:round(rosterBytes*1000/1024/elapsed),poseKiBps:round(poseBytes*1000/1024/elapsed),rosters,pulses,
   sqlAvgMs:round((final.ms-initial.ms)/completed),deliveries:totals.length,finalPeers:seen.reduce((n,map)=>n+map.size,0)});
 }
},hub?preview('omega').migration:undefined);
