import {lab,id,skill,sheet} from './lab.mjs';
import assert from 'node:assert/strict';
const denied=fn=>assert.rejects(fn,{code:'42501'});
const pose=[1,1,660,790,-1,-1,6,0,0,0,0];
const join={join:true},msg={avatar:'axio',style:0,mode:'fala',body:'Sala de teste'};
await lab(async({db,client})=>{
 const [admin,alpha,sigma,guest,player]=await Promise.all([1,2,3,4,51].map(client));
 const access=p=>p.call('ny_lab_access_v15');
 const anon=await client();await anon.c.query('set role anon');
 for(const fn of ['access_v15','direct_v15','social_v15','persona_v16','sync_v17'])
  await denied(()=>anon.call('ny_lab_'+fn,{op:'list',place:'free:0'}));
 for(const t of ['chat','presence15','stage15','invites15','byline16','frame17','change17'])
  await denied(()=>sigma.c.query('select * from ny_lab.'+t));
 await db.query('update ny_lab.release set enabled=false');
 assert.equal(await access(admin),null);
 await db.query("update ny_lab.release set enabled=true;update ny_lab.gate15 set audience='omega'");
 assert.equal(await access(alpha),null);
 await db.query("update ny_lab.gate15 set audience='pilot'");
 assert.equal(await access(player),null);
 await admin.c.query("set test.provider='other'");
 assert.equal(await access(admin),null);
 await denied(()=>admin.sync(join));
 await admin.c.query("set test.provider='custom:discord-identify'");
 assert.equal((await access(admin)).access,'admin');
 await denied(()=>sigma.direct('board'));
 await denied(()=>guest.sync(join,'free:25'));
 console.log('OK · Perfis, provedor, liberação, permissões e tabelas');

 const sid=id(201),room='session:'+sid+':0';
 assert.equal((await guest.direct('list')).sessions.length,0);
 assert.equal((await sigma.direct('list')).sessions.length,1);
 await denied(()=>sigma.sync(join,'session:'+id(202)+':0'));
 await denied(()=>guest.sync(join,room));
 const [stage]=(await admin.direct('board')).agenda;
 const cfg={id:sid,director:id(2),kind:'event',config:stage.config,revision:0};
 await denied(()=>alpha.direct('save',cfg));
 await admin.direct('save',cfg);
 assert.equal((await admin.direct('save',cfg)).error,'stale');
 assert.equal((await sigma.direct('list')).sessions[0].kind,'event');
 await alpha.direct('save',{...cfg,revision:1,kind:'tie'});
 assert.equal((await sigma.direct('list')).sessions[0].kind,'tie');
 await denied(()=>sigma.sync(join,room.slice(0,-1)+'1'));
 await alpha.sync(join,room);await sigma.sync(join,room);
 await alpha.direct('pause',{id:sid,revision:2});
 assert.equal((await sigma.social('say',msg,room)).error,'paused');
 assert.equal((await sigma.sync({pose},room)).ack,null);
 await alpha.direct('resume',{id:sid,revision:3});
 assert.equal((await sigma.sync({pose},room)).ack,1);
 const said=await sigma.social('say',msg,room);
 await denied(()=>sigma.persona('remove',{id:said.id},room));
 assert.equal((await alpha.persona('remove',{id:said.id},room)).removed,said.id);
 await db.query('delete from sessions_private.inscricoes where sessao_id=$1',[sid]);
 await denied(()=>sigma.sync({},room));
 await denied(()=>sigma.persona('history',{},room));
 await alpha.direct('end',{id:sid,revision:4});
 await denied(()=>alpha.sync({},room));
 console.log('OK · Agenda, inscrição, delegação, pausa, retomada, moderação e encerramento');

 const ids=Array.from({length:9},(_,i)=>id(i+4));
 for(const targets of [ids.slice(1),ids.concat(id(25)),ids.with(0,id(3)),ids.with(0,id(5)),ids.with(0,id(50))])
  assert.equal((await sigma.direct('invite',{ids:targets})).error,'team');
 const [team]=(await sigma.direct('invite',{ids})).teams;
 const base='team:'+team.id+':7';
 assert.equal(team.accepted,1);
 assert.equal((await sigma.direct('invite',{ids})).error,'exists');
 await sigma.sync(join,base);
 await denied(()=>guest.sync(join,base));
 await guest.direct('accept',{id:team.id});
 const more=await Promise.all(Array.from({length:8},(_,i)=>client(i+5)));
 await Promise.all(more.map(async p=>{
  await p.direct('accept',{id:team.id});
  await p.sync(join,base);
 }));
 assert.equal((await sigma.direct('list')).teams[0].accepted,10);
 assert.equal((await guest.sync(join,base)).peers.length,9);
 await denied(()=>guest.direct('close',{id:team.id}));
 await denied(()=>guest.sync(join,base.slice(0,-1)+'8'));
 await db.query("update public.profiles set faccao_id='b' where id=$1",[id(4)]);
 await denied(()=>guest.sync({},base));
 await sigma.direct('close',{id:team.id});await denied(()=>sigma.sync({},base));
 await denied(()=>more[0].sync({},base));
 console.log('OK · Criador + 9, aceite, afiliação e sala da equipe');

 await admin.sync(join);await guest.sync(join);
 await denied(()=>guest.sync(join,'free:0',admin.ticket));
 const token=crypto.randomUUID();
 await admin.sync(join,'free:0',token);
 assert.equal((await admin.sync(join,'free:0',crypto.randomUUID())).error,'limit');
 await admin.call('ny_lab_social_v15',{op:'leave',place:'free:0',ticket:token});
 assert.equal((await guest.sync({},'free:1')).error,'expired');
 for(const bad of [pose.slice(1),pose.with(2,-10),pose.with(6,8),pose.with(9,40),pose.with(10,'text')])
  await assert.rejects(()=>admin.sync({pose:bad}),{code:'22023'});
 assert.equal((await admin.sync({pose})).ack,1);
 assert.equal((await admin.sync({pose})).ack,1);
 const state=await guest.sync({}),seat=state.updates[0][0];
 assert.deepEqual(state.updates,[[seat,pose]]);
 assert.deepEqual((await guest.sync({known:{[seat]:1}})).updates,[]);
 await guest.sync(join,'free:1');
 assert.deepEqual((await admin.sync({})).peers,[]);
 await guest.sync(join);
 console.log('OK · Tíquetes, isolamento entre mapas, limites e sincronização incremental');

 assert.deepEqual(await admin.persona('list'),[{id:sheet.id,label:sheet.titulo}]);
 for(const n of [102,103])assert.equal((await admin.persona('check',{sheet:id(n)})).error,'stale');
 const {revision}=await admin.persona('check',{sheet:sheet.id});
 const power={sheet:sheet.id,revision,avatar:'axio',slot:0,source:'expositor',title:skill.titulo};
 assert.equal((await admin.persona('power',{...power,title:'Inexistente'})).error,'stale');
 assert.equal((await admin.social('say',{...msg,body:'x'.repeat(201)})).error,'text');
 const cast=await admin.persona('power',power);
 assert.equal(cast.body,'Usa '+skill.titulo+'.');
 assert.equal((await admin.social('say',msg)).error,'slow');
 const delta=await guest.sync({});
 assert.equal(delta.events[0].codename,sheet.titulo);
 assert.equal(delta.events[0].technique,true);
 for(const field of [sheet.id,id(1),admin.ticket])assert.ok(!JSON.stringify(delta).includes(field));
 await db.query("update public.fichas set updated_at=now() where id=$1",[sheet.id]);
 assert.equal((await admin.persona('power',power)).error,'stale');
 await admin.persona('remove',{id:cast.id});
 assert.deepEqual((await guest.sync({after:delta.after})).events,[{removed:cast.id}]);
 assert.deepEqual(await guest.persona('history'),[]);
 console.log('OK · Fichas próprias aprovadas, revisão, técnicas, cadência e remoção');

 await db.query(`insert into ny_lab.chat(room,peer,avatar,mode,body,style)
   select 'free:0',gen_random_uuid(),'axio','fala',i::text,0 from generate_series(1,125) i`);
 let after=delta.after,rows=[];
 for(let k=0;k<3;k++){
  const batch=await guest.sync({after});
  assert.equal(batch.full,k<2);rows.push(...batch.events.filter(m=>m.id));after=batch.after;
 }
 assert.equal(new Set(rows.map(r=>r.id)).size,125);
 const recent=(await guest.sync(join)).events;
 assert.deepEqual(recent.map(m=>m.id),rows.slice(-60).map(m=>m.id));
 const older=await guest.persona('history',{before:recent[0].id});
 assert.deepEqual(older.map(m=>m.id),rows.slice(5,65).map(m=>m.id));
 await db.query("update ny_lab.presence15 set touched=now()-interval '70 seconds' where token=$1",[guest.ticket]);
 assert.equal((await guest.sync({})).error,'expired');
 await guest.sync(join);
 await db.query("update public.profiles set rank='player' where id=$1",[id(4)]);
 await denied(()=>guest.sync({}));
 await denied(()=>guest.persona('history'));
 console.log('OK · 125 mensagens, paginação, expiração e revogação');
});
