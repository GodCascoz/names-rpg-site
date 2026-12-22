// Local disposable PostgreSQL only. Loopback with one-time SCRAM authentication.
import pg from 'pg';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:net';
import {writeFileSync,mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {resolve} from 'node:path';
import {tmpdir} from 'node:os';

export const id=i=>'10000000-0000-4000-8000-'+String(i).padStart(12,'0');
// Public releases exclude the original installation scripts. Read the pinned
// historical Git objects when those files are absent. Never fetch from here.
function sql(file){
 const path='_ops/ny-lab/'+file+'.sql';
 try{return readFileSync(path,'utf8')}catch(e){
  if(e.code!=='ENOENT'||!['install','social','v15/install'].includes(file))throw e;
  const rev=file==='install'?'d415aae9e783d6e7801ec98f77998b067b510ebc':'be84b1dc308edab21ddc17b5543aedf09d790f0a';
  return execFileSync('git',['show',rev+':'+path],{encoding:'utf8'});
 }
}
export const skill={titulo:'Luz de ensaio',categoria:'poder',descricao:'Luz azul'};
export const sheet={id:id(101),owner_id:id(1),nome:'Axoloteu',titulo:'Doutor Axio',especie:'Atlante',expositor:[skill],habilidades_especie:[]};
export const mock=`
export const isDiscord=()=>true;
export function createRecordsClient(){
 const callbacks=new Set(),user={id:'${sheet.owner_id}'};
 window.logoutTest=()=>callbacks.forEach(f=>f('SIGNED_OUT',null));
 return {auth:{getSession:async()=>({data:{session:{user}}}),getUser:async()=>({data:{user}}),
  onAuthStateChange(f){callbacks.add(f);return {data:{subscription:{unsubscribe:()=>callbacks.delete(f)}}}}},
  rpc(name,args){return {abortSignal:()=>window.localRPC(name,args)}}};
}`;
const binary=resolve(process.env.PG_BIN||'node_modules/@embedded-postgres/linux-x64/native/bin');
const rpc={
 ny_lab_avatar18:['op','ticket','place','item'],
 ny_lab_hub18:['op','ticket','place','item'],ny_lab_sync_hub18:['ticket','place','item'],
 ny_lab_access_v15:[],ny_lab_direct_v15:['op','item'],
 ny_lab_social_v15:['op','ticket','place','item'],ny_lab_persona_v16:['op','ticket','place','item'],
 ny_lab_sync_v17:['ticket','place','item'],ny_lab_sync_scene_v18:['ticket','place','item']
};
export async function lab(run,previewSQL){
 const sock=mkdtempSync(tmpdir()+'/ny18-'),dir=sock+'/data',pool=new Set();
 const exec=(bin,...args)=>execFileSync(binary+'/'+bin,args,{encoding:'utf8',timeout:30000});
 const host='127.0.0.1',password=crypto.randomUUID();
 let running=false;
 const port=await new Promise((ok,fail)=>{
  const s=createServer().once('error',fail).listen(0,host,()=>{
   const p=s.address().port;s.close(()=>ok(p));
  });
 });
 async function client(i){
  const c=new pg.Client({host,user:'postgres',password,port,database:'postgres',ssl:false});
  pool.add(c);await c.connect();
  if(i)await c.query("set role authenticated;set test.uid='"+id(i)+"';set test.provider='custom:discord-identify'");
  const call=async(name,data={})=>{
   if(!Object.hasOwn(rpc,name))throw Error('RPC inesperada '+name);
   const args=rpc[name].map(k=>k==='item'?data[k]??{}:data[k]);
   return (await c.query('select public.'+name+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as r',args)).rows[0].r;
  };
  const ticket=crypto.randomUUID();
  return {c,call,ticket,sync:(item,place='free:0',token=ticket)=>call('ny_lab_sync_v17',{item,place,ticket:token}),
   direct:(op,item)=>call('ny_lab_direct_v15',{op,item}),
   social:(op,item,place='free:0')=>call('ny_lab_social_v15',{op,ticket,place,item}),
   persona:(op,item,place='free:0')=>call('ny_lab_persona_v16',{op,ticket,place,item}),
   async close(){await c.end();pool.delete(c)}};
 }
 try{
  writeFileSync(sock+'/pw',password+'\n',{mode:0o600});
  exec('initdb','-D',dir,'-U','postgres','--no-locale','-E','UTF8','--auth-local=reject','--auth-host=scram-sha-256','--pwfile='+sock+'/pw');
  try{exec('pg_ctl','-D',dir,'-l',sock+'/log','-o',"-h 127.0.0.1 -p "+port+" -c unix_socket_directories='' -c shared_buffers=32MB -c jit=off -c track_functions=pl",'-w','start')}catch(e){console.error(readFileSync(sock+'/log','utf8'));throw e}
  running=true;
  const {c:db}=await client();
  await db.query(`
   create role authenticated;create role anon;
   create schema auth;create schema realtime;create schema sessions_private;
   grant usage on schema auth,realtime to authenticated;
   create function auth.uid() returns uuid language sql stable as $$select current_setting('test.uid',true)::uuid$$;
   create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('app_metadata',jsonb_build_object('provider',current_setting('test.provider',true)))$$;
   create function realtime.topic() returns text language sql as $$select current_setting('test.topic',true)$$;
   create function realtime.send(jsonb,text,text,boolean) returns void language sql as $$select 1$$;
   create table realtime.messages(extension text);alter table realtime.messages enable row level security;
   grant select,insert on realtime.messages to authenticated;
   create table public.profiles(id uuid primary key,rank text,nome_jogador text,faccao_id text);
   grant select on public.profiles to authenticated;
   create table public.faccao(id text primary key,nome text);
   create table sessions_private.sessoes(id uuid primary key,titulo text,inicio timestamptz,encerrada_em timestamptz);
   create table sessions_private.inscricoes(sessao_id uuid,jogador_id uuid);
   create table public.fichas(id uuid primary key,owner_id uuid,titulo text,updated_at timestamptz default now(),expositor jsonb,habilidades_especie jsonb);
   create table public.ficha_triagem(ficha_id uuid primary key,status text,updated_at timestamptz default now());
   insert into public.faccao values('a','Base A'),('b','Base B');
   insert into public.profiles select ('10000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,
    case i when 1 then 'admin' when 2 then 'alpha' when 51 then 'player' else 'sigma' end,
    'Teste '||i,case when i=50 then 'b' else 'a' end from generate_series(1,51) i;
   insert into public.fichas(id,owner_id,titulo,expositor) values
    ('${sheet.id}','${id(1)}','Doutor Axio','${JSON.stringify(sheet.expositor)}'),
    ('${id(102)}','${id(2)}','Outra ficha','[]'),('${id(103)}','${id(1)}','Pendente','[]');
   insert into public.ficha_triagem(ficha_id,status) select id,case when titulo='Pendente' then 'pendente' else 'aprovada' end from public.fichas;
   insert into sessions_private.sessoes values('${id(201)}','Hoje',now()-interval '5 minutes',null),('${id(202)}','Amanhã',now()+interval '1 day',null);
   insert into sessions_private.inscricoes select id,'${id(3)}' from sessions_private.sessoes;
  `);
  for(const file of ['install','social','v15/install'])await db.query(sql(file));
  if(previewSQL)await db.query(readFileSync('_ops/ny-lab/v18/social/fixture.sql','utf8'));
  if(previewSQL)await db.query('begin;\n'+previewSQL+'\ncommit;');
  else for(const file of ['v16/install','v17/install'])await db.query(sql(file));
  await db.query("update ny_lab.release set enabled=true;update ny_lab.gate15 set audience='pilot'");
  await run({db,client});
 }finally{
  await Promise.allSettled([...pool].map(c=>c.end()));
  if(running)exec('pg_ctl','-D',dir,'-m','fast','-w','stop');
  rmSync(sock,{recursive:true,force:true});
 }
}
