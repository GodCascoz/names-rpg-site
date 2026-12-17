// Apenas em memória. Executar com @electric-sql/pglite 0.3.14 para desenvolvimento.
import {PGlite} from '@electric-sql/pglite';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const db=new PGlite();
const sql=file=>readFile(new URL(file,import.meta.url),'utf8');
const uid=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const one=async q=>(await db.query(q)).rows[0]?.val;
const asUser=async n=>db.exec("reset role; set role authenticated; set test.uid='"+uid(n)+"';");
const open=()=>one("select public.ny_lab_v1() as val");
const forbidden=async q=>assert.rejects(db.query(q),{code:'42501'});
try {
 await db.exec(`
 create role anon; create role authenticated;
 create schema auth;
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.uid',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('app_metadata',jsonb_build_object('provider',current_setting('test.provider',true)))$$;
 set test.provider='custom:discord-identify';
 grant usage on schema auth to authenticated;
 create table public.profiles(id uuid primary key,rank text);
 alter table public.profiles enable row level security;
 grant select on public.profiles to authenticated;
 create policy self on public.profiles for select to authenticated using(id=auth.uid());
 `);
 for (const [i,rank] of ['admin','alpha','sigma','player'].entries())
   await db.query('insert into public.profiles values ($1,$2)',[uid(i+1),rank]);
 await db.exec(await sql('install.sql'));
 await db.exec('set role anon');
 await forbidden('select public.ny_lab_v1()');
 await forbidden('select * from ny_lab.release');
 await asUser(1);
 assert.equal(await open(),null);
 await db.exec("reset role; update ny_lab.release set enabled=true");
 for (const i of [2,3,4,5]){
   await asUser(i);
   assert.equal(await open(),null);
   assert.equal(await one("select count(*)::int val from ny_lab.release"),0);
 }
 await forbidden("update ny_lab.release set enabled=true");
 await asUser(1);
 await db.exec("set test.provider='email'");
 assert.equal(await open(),null);
 await db.exec("set test.provider='custom:discord-identify'");
 const grant=await open();
 assert.equal(grant.uid,uid(1));
 assert.equal(grant.ttl,60);
 assert.equal((await open()).access,'omega');
 await db.exec("reset role; update public.profiles set rank='player' where rank='admin'");
 await asUser(1);
 assert.equal(await open(),null);
 await db.exec('reset role');
 await db.exec(await sql('rollback.sql'));
 await asUser(1);
 await forbidden("select public.ny_lab_v1()");
 console.log('OK · controle de acesso e rollback');
} finally {await db.close()}
