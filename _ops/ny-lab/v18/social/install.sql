-- Experimental social layer. The server resolves targets and keeps account IDs out of the frame.
alter table ny_lab.frame17 add column persona uuid, add column saving boolean not null default false,
 add column entered timestamptz not null default clock_timestamp();
create table ny_lab.contacts18(uid uuid primary key references public.profiles(id) on delete cascade,
 handle uuid unique not null default gen_random_uuid());
create table ny_lab.memories18(reader uuid references public.profiles(id) on delete cascade,
 sid uuid, title text, message bigint references ny_lab.chat(id) on delete cascade, primary key(reader,sid,message));
create index memories18_message on ny_lab.memories18(message);
-- Only separately granted, individually identified game objects are transferable.
create table ny_lab.goods18(id uuid primary key default gen_random_uuid(),owner_id uuid not null references public.profiles(id),
 label text not null check(char_length(label) between 1 and 90));
create index goods18_owner on ny_lab.goods18(owner_id);
create table ny_lab.offers18(id uuid primary key default gen_random_uuid(),sender uuid not null,recipient uuid not null,
 given uuid references ny_lab.goods18(id),wanted uuid references ny_lab.goods18(id),created timestamptz default now(),
 check(sender<>recipient and given<>wanted));
create index offers18_from on ny_lab.offers18(sender);
create index offers18_to on ny_lab.offers18(recipient);
-- Transient delivery only. The free chat itself lives in the open game window.
create unlogged table ny_lab.air18(id bigint generated always as identity primary key,room text not null,
 token uuid references ny_lab.presence15(token) on delete cascade, sent timestamptz default clock_timestamp(),payload jsonb);
create index air18_room on ny_lab.air18(room,id);
create unlogged table ny_lab.private18(id bigint generated always as identity primary key,room text not null,
 sender uuid not null, recipient uuid not null,body text not null,sent timestamptz default clock_timestamp());
create index private18_room on ny_lab.private18(room,id);
create unlogged table ny_lab.duet18(id uuid primary key default gen_random_uuid(),room text not null,
 a bigint references ny_lab.frame17(seat) on delete cascade,b bigint references ny_lab.frame17(seat) on delete cascade,
 live boolean default false,until_at timestamptz default now()+interval '40 seconds', unique(a,b));
do $lock$
declare t text;
begin
 foreach t in array array['contacts18','memories18','goods18','offers18','air18','private18','duet18'] loop
  execute format('alter table ny_lab.%I enable row level security',t);
  execute format('revoke all on ny_lab.%I from public,anon,authenticated',t);
 end loop;
end $lock$;
create function ny_lab.remember18() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into ny_lab.memories18(reader,sid,title,message)
 select p.owner_id,s.id,s.titulo,new.id from ny_lab.presence15 p join ny_lab.frame17 f using(token)
 join sessions_private.sessoes s on s.id=split_part(new.room,':',2)::uuid
 where p.room=new.room and f.room=new.room and f.saving and p.touched>now()-interval '40 seconds'
 and s.encerrada_em is null and (exists(select from sessions_private.inscricoes i where i.sessao_id=s.id and i.jogador_id=p.owner_id)
  or exists(select from public.profiles pr left join ny_lab.stage15 st on st.sid=s.id where pr.id=p.owner_id
    and (pr.rank='admin' or (pr.rank='alpha' and st.director=p.owner_id))))
 on conflict do nothing;
 return new;
end $$;
revoke all on function ny_lab.remember18() from public,anon,authenticated;
create trigger remember18 after insert on ny_lab.chat for each row when(new.room like 'session:%') execute function ny_lab.remember18();

create function public.ny_lab_hub18(op text,ticket uuid,place text,item jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 who uuid:=auth.uid(); tier text:=ny_lab.role15(); dest uuid; me bigint; other bigint; person uuid; my_peer uuid;
 roster_text text; roster_tag text;
 sid uuid; label text; result jsonb; entry jsonb; proposal ny_lab.offers18%rowtype; stamp timestamptz;
 txt text:=btrim(item->>'text'); rid uuid:=case when op<>'remove' then (item->>'id')::uuid end; rec bigint; mode text; skill jsonb;
begin
 if not coalesce(tier in ('admin'),false) or who is null or jsonb_typeof(item) is distinct from 'object'
   or octet_length(item::text)>4096 then raise insufficient_privilege;end if;
 if op='available' then return '{"available":true}';end if;
 if op='memories' then
  if rid is null then
   return jsonb_build_object('list',coalesce((select jsonb_agg(q order by q.last_id desc) from
    (select m.sid id,max(m.title) title,max(m.message) last_id,count(*) total from ny_lab.memories18 m
     join ny_lab.chat c on c.id=m.message where m.reader=who and c.removed_at is null group by m.sid)q),'[]'));
  end if;
  return jsonb_build_object('lines',coalesce((select jsonb_agg(q order by q.id) from
   (select c.id,c.body,c.mode,c.style,c.sent,coalesce(b.codename,c.avatar) as name from ny_lab.memories18 m
    join ny_lab.chat c on c.id=m.message left join ny_lab.byline16 b on b.message_id=c.id
    where m.reader=who and m.sid=rid and c.removed_at is null and c.id>coalesce((item->>'after')::bigint,0)
    order by c.id limit 100)q),'[]'));
 end if;
 if not ny_lab.allowed15(place) then raise insufficient_privilege;end if;
 select f.seat,f.persona,p.peer,f.entered into me,person,my_peer,stamp from ny_lab.presence15 p join ny_lab.frame17 f using(token)
 where p.owner_id=who and p.token=ticket and p.room=place and f.room=place and p.touched>now()-interval '65 seconds';
 if not found then raise insufficient_privilege;end if;
 if op='memory' then
  if place not like 'session:%' then raise insufficient_privilege;end if;
  update ny_lab.frame17 set saving=coalesce(item->'on'='true'::jsonb,false) where seat=me;
  return jsonb_build_object('saving',coalesce(item->'on'='true'::jsonb,false));
 end if;
 if op='pulse' then
  -- One authorized snapshot. A stable seat order keeps a movement-only update
  -- from changing the tag. The tag is a cache hint, never an access credential.
  select coalesce(json_agg(r order by r.seat)::text,'[]') into roster_text from (
   select f.seat,p.peer,coalesce(nullif(btrim(h.titulo),''),pr.nome_jogador) as name,k.handle,a.version as outfit
   from ny_lab.frame17 f join ny_lab.presence15 p using(token) join public.profiles pr on pr.id=p.owner_id
   join ny_lab.contacts18 k on k.uid=p.owner_id
   left join public.fichas h on h.id=f.persona and h.owner_id=p.owner_id and exists(select from public.ficha_triagem t where t.ficha_id=h.id and t.status='aprovada')
   left join ny_lab.avatar18 a on a.sheet=h.id and a.holder=p.owner_id
   where f.room=place and p.room=place and p.touched>now()-interval '40 seconds'
  ) r;
  roster_tag:=md5(roster_text);
  return jsonb_build_object('self',me,'saving',(select saving from ny_lab.frame17 where seat=me),
  'rosterTag',roster_tag,'roster',case when (item->>'rosterTag') is distinct from roster_tag then roster_text::jsonb end,
  'friends',coalesce((select jsonb_agg(jsonb_build_object('handle',k.handle,'name',pr.nome_jogador,
   'accepted',l.aceito,'mine',l.autor=who,'online',exists(select from ny_lab.presence15 p where p.owner_id=k.uid and p.touched>now()-interval '40 seconds')))
   from sessions_private.lacos l join public.profiles pr on pr.id=case when l.autor=who then l.alvo else l.autor end
   join ny_lab.contacts18 k on k.uid=pr.id where who in(l.autor,l.alvo)),'[]'),
  'duets',coalesce((select jsonb_agg(jsonb_build_object('id',d.id,'a',d.a,'b',d.b,'live',d.live,
    'ms',floor(extract(epoch from(d.until_at-clock_timestamp()))*1000))) from ny_lab.duet18 d
   where d.room=place and d.until_at>clock_timestamp() and (d.live or me in(d.a,d.b))),'[]'),
  'whispers',coalesce((select jsonb_agg(q order by q.id) from (select w.id,w.body,w.sent,a.nome_jogador as sender,
    b.nome_jogador as recipient,w.sender=who as mine from ny_lab.private18 w
    join public.profiles a on a.id=w.sender join public.profiles b on b.id=w.recipient
    where w.room=place and w.id>coalesce((item->>'whisperAfter')::bigint,0) and (tier='admin' or who in(w.sender,w.recipient)) and w.sent>=stamp
    order by w.id desc limit 50)q),'[]'),
  'trades',(select count(*) from ny_lab.offers18 where recipient=who)+(select count(*) from sessions_private.trocas
    where (alvo=who and estado='aberta') or (autor=who and estado='respondida')),
  'latest',(select max(id) from sessions_private.conversas_rp where alvo=who and tipo='direta'));
 end if;
 if item ? 'seat' then
  select f.seat,p.owner_id,f.persona into other,dest,person from ny_lab.frame17 f join ny_lab.presence15 p using(token)
   where f.seat=(item->>'seat')::bigint and f.room=place and p.room=place and p.touched>now()-interval '40 seconds';
  if not found or dest=who then raise insufficient_privilege;end if;
 elsif item ? 'handle' then
  select k.uid into dest from ny_lab.contacts18 k where k.handle=(item->>'handle')::uuid and exists(
    select from sessions_private.lacos l where (l.autor=who and l.alvo=k.uid) or(l.autor=k.uid and l.alvo=who));
  if not found then raise insufficient_privilege;end if;
 end if;
 if op='profile' and other is not null then
  select jsonb_build_object('name',f.titulo,'species',coalesce(to_jsonb(f)->>'especie_customizada',to_jsonb(f)->>'especie'),
   'faction',a.nome,'age',to_jsonb(f)->>'idade','story',left(to_jsonb(f)->>'historia',2000),
   'abilities',coalesce((select jsonb_agg(jsonb_build_object('name',v->>'titulo','description',left(v->>'descricao',1200)))
      from jsonb_array_elements(coalesce(f.expositor,'[]')) v where v->>'categoria' in ('poder','habilidade','item')),'[]'))
   into result from public.fichas f join public.ficha_triagem t on t.ficha_id=f.id join public.profiles pr on pr.id=dest
   left join public.faccao a on a.id=pr.faccao_id where f.id=person and f.owner_id=dest and t.status='aprovada';
  return coalesce(result,'{"demo":true}');
 end if;
 if op in ('friend','accept','decline','dm','messages') then
  if dest is null or (op='friend' and other is null) then raise insufficient_privilege;end if;
  if op='decline' then
   delete from sessions_private.lacos where autor=dest and alvo=who and not aceito;
  else
   result:=public.rede_babilonia(jsonb_build_object('op',case op when 'friend' then 'pedir' when 'accept' then 'aceitar'
    when 'dm' then 'enviar' else 'ler' end,'to',dest,'type','direta','text',txt));
  end if;
  return case when op in ('messages','dm') then jsonb_build_object('messages',result) else '{"ok":true}'::jsonb end;
 end if;
 if op in ('whisper','duet') and other is not null then
  if not ny_lab.allowed15(place,false,true) then raise insufficient_privilege;end if;
  if op='whisper' then
   if txt is null or char_length(txt) not between 1 and 200 or txt ~ '[[:cntrl:]]' then raise invalid_parameter_value;end if;
   perform pg_advisory_xact_lock(hashtext('whisper18'),hashtext(who::text));
   if exists(select from ny_lab.private18 where sender=who and sent>clock_timestamp()-interval '1 second') then return '{"error":"slow"}';end if;
   delete from ny_lab.private18 where sent<now()-interval '1 hour';
   insert into ny_lab.private18(room,sender,recipient,body) values(place,who,dest,txt);
  else
   delete from ny_lab.duet18 where until_at<now();
   insert into ny_lab.duet18(room,a,b) values(place,me,other) on conflict(a,b) do nothing;
  end if;
  return '{"ok":true}';
 end if;
 if op in ('joinFx','rejectFx') then
  if op='joinFx' then
   update ny_lab.duet18 set live=true,until_at=now()+interval '15 seconds'
    where id=rid and room=place and b=me and not live and until_at>now() and exists(
     select from ny_lab.presence15 p join ny_lab.frame17 f using(token) where f.seat=a and p.touched>now()-interval '40 seconds');
  else delete from ny_lab.duet18 where id=rid and room=place and me in(a,b);
  end if;
  if not found then return '{"error":"stale"}';end if;
  return '{"ok":true}';
 end if;
 if op='inventory' then
  return jsonb_build_object(
   'goods',coalesce((select jsonb_agg(jsonb_build_object('id',g.id,'label',g.label,'mine',g.owner_id=who))
     from ny_lab.goods18 g where g.owner_id=who or (other is not null and g.owner_id=dest)),'[]'),
   'cards',coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'label',c.nome) order by c.nome)
     from sessions_private.posse(who) z join sessions_private.cartas c on c.id=z.carta),'[]'),
   'offers',coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'mine',t.sender=who,'name',pr.nome_jogador,
     'give',a.label,'want',b.label)) from ny_lab.offers18 t join ny_lab.goods18 a on a.id=t.given join ny_lab.goods18 b on b.id=t.wanted
     join public.profiles pr on pr.id=case when t.sender=who then t.recipient else t.sender end where who in(t.sender,t.recipient)),'[]'),
   'deals',coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'mine',t.autor=who,'name',pr.nome_jogador,
     'give',a.nome,'want',b.nome,'status',t.estado)) from sessions_private.trocas t join sessions_private.cartas a on a.id=t.oferta
     left join sessions_private.cartas b on b.id=t.retorno join public.profiles pr on pr.id=case when t.autor=who then t.alvo else t.autor end
      where who in(t.autor,t.alvo) and t.estado in ('aberta','respondida')),'[]'));
 end if;
 if op='card' and item->>'action' in ('oferecer','responder','confirmar','recusar','cancelar') then
  if item->>'action'='oferecer' and other is null then raise insufficient_privilege;end if;
  perform public.negociar_carta(item->>'action',rid,dest,(item->>'card')::int);
  return '{"ok":true}';
 end if;
 if op='offer' and other is not null then
  perform pg_advisory_xact_lock(hashtext('offer18'),hashtext(who::text));
  if (select count(*) from ny_lab.offers18 where sender=who)>=12 then return '{"error":"slow"}';end if;
  insert into ny_lab.offers18(sender,recipient,given,wanted) select who,dest,a.id,b.id
   from ny_lab.goods18 a,ny_lab.goods18 b where a.id=(item->>'give')::uuid and b.id=(item->>'want')::uuid
   and a.owner_id=who and b.owner_id=dest;
  if not found then return '{"error":"stale"}';end if;
  return '{"ok":true}';
 end if;
 if op in ('exchange','cancel') then
  select * into proposal from ny_lab.offers18 where id=rid and who in(sender,recipient);
  if not found then return '{"error":"stale"}';end if;
  if op='cancel' then delete from ny_lab.offers18 where id=rid;return '{"ok":true}';end if;
  if proposal.recipient<>who then raise insufficient_privilege;end if;
  perform 1 from ny_lab.goods18 where id in(proposal.given,proposal.wanted) order by id for update;
  perform 1 from ny_lab.offers18 where id=rid for update;
  if not found or not exists(select from ny_lab.goods18 where id=proposal.given and owner_id=proposal.sender)
   or not exists(select from ny_lab.goods18 where id=proposal.wanted and owner_id=who) then return '{"error":"stale"}';end if;
  update ny_lab.goods18 set owner_id=case when id=proposal.given then who else proposal.sender end
   where id in(proposal.given,proposal.wanted);
  delete from ny_lab.offers18 where given in(proposal.given,proposal.wanted) or wanted in(proposal.given,proposal.wanted);
  return '{"ok":true}';
 end if;
 if place like 'free:%' and op='remove' and tier='admin' then
  update ny_lab.air18 set payload=null where room=place and id=(item->>'id')::bigint;
  return jsonb_build_object('removed',(item->>'id')::bigint);
 end if;
 if place like 'free:%' and op in ('say','power') then
  if item ? 'sheet' then
   entry:=public.ny_lab_persona_v16('check',ticket,place,item);
   if entry ? 'error' then return entry;end if;
   label:=entry->>'label';
  end if;
  if op='power' then
   select case item->>'source' when 'expositor' then f.expositor->(item->>'slot')::int
     when 'habilidades_especie' then f.habilidades_especie->(item->>'slot')::int end into skill
    from public.fichas f where f.owner_id=who and f.id=(item->>'sheet')::uuid;
   if skill->>'titulo' is null or skill->>'titulo' is distinct from item->>'title' then raise insufficient_privilege;end if;
   txt:='Usa '||left(item->>'title',190)||'.';mode:='acao';
  else txt:=btrim(item->>'body');mode:=item->>'mode';end if;
  if not coalesce(char_length(txt) between 1 and 200 and txt !~ '[[:cntrl:]]' and mode in ('fala','acao','pensamento','off')
   and item->>'avatar' in ('axio','axoloteu','morrigan') and (op='power' or item->>'style' in ('0','1','2','3')),false)
   then return '{"error":"text"}';end if;
  perform pg_advisory_xact_lock(hashtext('air18'),hashtext(place));
  if exists(select from ny_lab.presence15 where owner_id=who and spoke>clock_timestamp()-interval '1500 milliseconds')
   then return '{"error":"slow"}';end if;
  update ny_lab.presence15 set spoke=clock_timestamp() where token=ticket;
  delete from ny_lab.air18 where sent<now()-interval '90 seconds';
  result:=jsonb_build_object('peer',my_peer,'mode',mode,'body',txt,'avatar',item->>'avatar',
    'style',case when op='power' then 2 else (item->>'style')::int end,'sent',clock_timestamp(),
    'codename',coalesce(label,(select nome_jogador from public.profiles where id=who)),'technique',op='power');
  insert into ny_lab.air18(room,token,payload) values(place,ticket,result) returning id into rec;
  return result||jsonb_build_object('id',rec);
 end if;
 raise insufficient_privilege;
end $$;

create function public.ny_lab_sync_hub18(ticket uuid,place text,item jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare reply jsonb; u uuid:=auth.uid(); events jsonb; stamp timestamptz; who uuid; n bigint; keep_saving boolean:=false;
begin
 -- Same live ticket and session only. A new visit always starts with recording off.
 if item->'join'='true'::jsonb and place like 'session:%' then
  select exists(select from ny_lab.frame17 f join ny_lab.presence15 p using(token)
   where f.token=ticket and p.owner_id=u and f.saving and p.touched>now()-interval '40 seconds'
   and f.room like 'session:%' and split_part(f.room,':',2)=split_part(place,':',2)) into keep_saving;
 end if;
 reply:=public.ny_lab_sync_scene_v18(ticket,place,item);
 if reply ? 'error' then return reply;end if;
 if item->'join'='true'::jsonb then
  insert into ny_lab.contacts18(uid) values(u) on conflict do nothing;
  if keep_saving then update ny_lab.frame17 set saving=true where token=ticket and room=place;end if;
 end if;
 if item ? 'identity' then
  select f.id into who from public.fichas f join public.ficha_triagem t on t.ficha_id=f.id
   where f.owner_id=u and f.id=(item->>'identity')::uuid and t.status='aprovada';
  update ny_lab.frame17 f set persona=who where f.token=ticket and f.room=place;
 end if;
 if place like 'free:%' then
  select f.entered into stamp from ny_lab.frame17 f where f.token=ticket;
  select coalesce(jsonb_agg(case when payload is null then jsonb_build_object('removed',id)
    else payload||jsonb_build_object('id',id) end order by id),'[]'),coalesce(max(id),0) into events,n
   from ny_lab.air18 where room=place and sent>=stamp and sent>now()-interval '90 seconds'
    and (id>coalesce((item->>'air')::bigint,0) or payload is null);
  reply:=reply||jsonb_build_object('events',events,'air',greatest(n,coalesce((item->>'air')::bigint,0)));
 end if;
 if item->'hub'='true'::jsonb or item->'join'='true'::jsonb then
  reply:=reply||jsonb_build_object('hub',public.ny_lab_hub18('pulse',ticket,place,jsonb_build_object(
   'whisperAfter',item->'whisperAfter',
   'rosterTag',case when item->'join' is distinct from 'true'::jsonb then item->>'rosterTag' end)));
 end if;
 return reply;
end $$;
revoke all on function public.ny_lab_hub18(text,uuid,text,jsonb),public.ny_lab_sync_hub18(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.ny_lab_hub18(text,uuid,text,jsonb),public.ny_lab_sync_hub18(uuid,text,jsonb) to authenticated;
