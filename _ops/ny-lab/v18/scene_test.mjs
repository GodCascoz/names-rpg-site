import assert from 'node:assert/strict';
import {preview} from './stage.mjs';
import {lab,id} from './lab.mjs';
const denied=fn=>assert.rejects(fn,{code:'42501'});
const join={join:true};
const scene=(user,item,place='free:0',ticket=user.ticket)=>user.call('ny_lab_sync_scene_v18',{ticket,place,item});
const edit=(kind,value,base)=>({sceneCmd:{kind,value,base,id:crypto.randomUUID()}});
const sky={period:'Noite',climate:'Inverno',intensity:85};
const fx={mode:'damage',span:5,mix:80,x:500,y:660};
await lab(async({client,db})=>{
 const admin=await client(1),alpha=await client(2),sigma=await client(3),other=await client(4);
 const anon=await client();await anon.c.query('set role anon');
 await denied(()=>scene(anon,join));
 await denied(()=>sigma.c.query('select * from ny_lab.scene18'));
 assert.equal((await scene(admin,join)).scene.rev,0);
 await scene(sigma,join);await scene(alpha,join);
 for(const u of [sigma,alpha])assert.equal((await scene(u,edit('sky',sky,0))).sceneAck,'denied');
 assert.equal((await scene(admin,edit('sky',sky,0),'free:0',sigma.ticket)).error,'expired');
 for(const bad of [{...fx,mode:'illegal'},{...fx,mix:101},{...fx,span:6},{...fx,x:-1},
  {...fx,y:1025},{...fx,x:'400'},{...fx,mix:null},{...fx,owner:'admin'},{}])
  assert.equal((await scene(admin,edit('fx',bad,0))).sceneAck,'invalid');
 assert.equal((await scene(admin,edit('sky',{...sky,climate:'inválido'},0))).sceneAck,'invalid');
 const cmd=edit('sky',sky,0),first=await scene(admin,cmd);
 assert.equal(first.sceneAck,'ok');assert.equal(first.scene.sky.climate,'Inverno');
 assert.deepEqual((await scene(admin,cmd)).scene.sky,first.scene.sky);
 assert.equal((await scene(admin,edit('sky',null,0))).sceneAck,'stale');
 assert.equal((await scene(sigma,{sceneRev:1})).scene,undefined);
 assert.equal((await scene(other,join,'free:1')).scene.rev,0);
 let rev=1;
 for(const mode of ['damage','quake','tsunami','hurricane','meteors','eruption','seaquake']){
  const sent=await scene(admin,edit('fx',{...fx,mode},rev++));
  const seen=(await scene(sigma,{sceneRev:rev-1})).scene;
  assert.equal(seen.fx.mode,mode);assert.equal(seen.fx.start,sent.scene.fx.start);
  assert.deepEqual(seen.sky,first.scene.sky);
 }
 await db.query("update ny_lab.scene18 set fx=jsonb_set(fx,'{start}',to_jsonb((fx->>'start')::bigint-6000))");
 assert.equal((await scene(other,join)).scene.fx,null);
 assert.equal((await scene(admin,edit('sky',null,rev))).scene.sky,null);
 const sid=id(201),room='session:'+sid+':0';
 const [stage]=(await admin.direct('board')).agenda;
 await admin.direct('save',{id:sid,director:id(2),kind:'saga',config:stage.config,revision:0});
 await denied(()=>scene(other,join,room));
 for(const u of [alpha,sigma,admin])await scene(u,join,room);
 assert.equal((await scene(sigma,edit('fx',fx,0),room)).sceneAck,'denied');
 assert.equal((await scene(alpha,edit('fx',fx,0),room)).sceneAck,'ok');
 const competing=await Promise.all([admin,alpha].map(u=>scene(u,edit('sky',sky,1),room)));
 assert.deepEqual(competing.map(r=>r.sceneAck).sort(),['ok','stale']);
 assert.equal((await scene(sigma,{},room)).scene.rev,2);
 await db.query('delete from sessions_private.inscricoes where sessao_id=$1',[sid]);
 await denied(()=>scene(sigma,{},room));
 const [team]=(await admin.direct('invite',{ids:Array.from({length:9},(_,j)=>id(4+j))})).teams;
 const base='team:'+team.id+':7';
 await scene(admin,join,base);
 assert.equal((await scene(admin,edit('sky',sky,0),base)).sceneAck,'denied');
 console.log('OK · acesso, titularidade, validação, repetição, concorrência, isolamento, sete efeitos, expiração e revogação');
},preview('pilot').migration);
await lab(async({client})=>{
 const admin=await client(1);
 await scene(admin,join);
 assert.equal((await scene(admin,edit('fx',fx,0))).sceneAck,'ok');
 for(const id of [2,3,51])await denied(async()=>scene(await client(id),join));
 console.log('OK · homologação simulada restrita ao Rank Ômega');
},preview('omega').migration);
