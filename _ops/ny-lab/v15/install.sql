-- Pending deployment on the isolated lab only. Requires install.sql and social.sql.
-- Default audience preserves the existing Discord + Omega boundary.
begin;
create table ny_lab.gate15(
 singleton boolean primary key check(singleton),
 audience text not null check(audience in ('omega','pilot','open'))
);
insert into ny_lab.gate15 values(true,'omega');
create table ny_lab.stage15(
 sid uuid primary key references sessions_private.sessoes(id) on delete cascade,
 director uuid references public.profiles(id) on delete set null,
 kind text not null check(kind in ('saga','event','tie')),
 status text not null default 'ready' check(status in ('ready','paused','ended')),
 config jsonb not null, revision int not null default 1,
 cue text, cue_id int not null default 0
);
create table ny_lab.teams15(
 id uuid primary key default gen_random_uuid(), host uuid not null references public.profiles(id) on delete cascade,
 faction text not null references public.faccao(id), closed boolean not null default false,
 created timestamptz not null default now()
);
create unique index one_team15 on ny_lab.teams15(host) where not closed;
create table ny_lab.invites15(
 team uuid references ny_lab.teams15(id) on delete cascade,
 member uuid references public.profiles(id) on delete cascade,
 answer text not null default 'pending' check(answer in ('pending','accepted','declined')),
 primary key(team,member)
);
create index my_invitations15 on ny_lab.invites15(member,team);
create table ny_lab.presence15(
 token uuid primary key, owner_id uuid not null, room text not null,
 peer uuid not null unique default gen_random_uuid(), touched timestamptz not null, spoke timestamptz
);
create index present15 on ny_lab.presence15(room,touched);
create index owner15 on ny_lab.presence15(owner_id,touched);
alter table ny_lab.gate15 enable row level security;
alter table ny_lab.stage15 enable row level security;
alter table ny_lab.teams15 enable row level security;
alter table ny_lab.invites15 enable row level security;
alter table ny_lab.presence15 enable row level security;

create function ny_lab.role15() returns text language sql stable security definer set search_path='' as $$
 select p.rank from public.profiles p cross join ny_lab.gate15 g
 where p.id=auth.uid() and auth.jwt()->'app_metadata'->>'provider'='custom:discord-identify'
 and exists(select 1 from ny_lab.release where version=1 and enabled)
 and (p.rank='admin' or g.audience='open' and p.rank in ('alpha','sigma','player') or g.audience='pilot' and p.rank in ('alpha','sigma'))
$$;
create function public.ny_lab_access_v15() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('access',ny_lab.role15(),'uid',auth.uid(),'version',15,'ttl',60,'briefing',briefing)
 from ny_lab.release where version=1 and enabled and ny_lab.role15() is not null
$$;

-- A session without a local override opens as Saga on its scheduled start.
create view ny_lab.agenda15 as
 select s.id,s.titulo as title,s.inicio as starts,s.inicio<=statement_timestamp() as live,
 coalesce(t.kind,'saga') as kind, t.director, coalesce(t.status,'ready') as status,
 coalesce(t.config,'{"start":0,"period":"Dia","climate":"Limpo","intro":"","effect":"none","population":5,"risk":0}'::jsonb) as config,
 coalesce(t.revision,0) as revision, coalesce(t.cue_id,0) as cue_id,t.cue
 from sessions_private.sessoes s left join ny_lab.stage15 t on t.sid=s.id
 where s.encerrada_em is null and t.status is distinct from 'ended';

create function ny_lab.enrolled15(s uuid) returns boolean language sql stable set search_path='' as $$
 select exists(select from sessions_private.inscricoes where sessao_id=s and jogador_id=auth.uid())
$$;
create function ny_lab.leads15(d uuid) returns boolean language sql stable set search_path='' as $$
 select coalesce(ny_lab.role15()='admin' or (ny_lab.role15()='alpha' and d=auth.uid()),false)
$$;
create view ny_lab.bases15 as
 select t.id,t.host,t.faction,f.nome as title from ny_lab.teams15 t
 join public.profiles p on p.id=t.host and p.faccao_id=t.faction
 join public.faccao f on f.id=t.faction where not t.closed;

-- The scope is always checked again on the server, including chat and presence.
create function ny_lab.allowed15(place text,moderate boolean default false,writing boolean default false)
returns boolean language plpgsql stable security definer set search_path='' as $$
declare tier text:=ny_lab.role15(); group_id uuid; area int;
begin
 if tier is null or place is null then return false; end if;
 if place ~ '^free:([0-9]|1[0-9]|2[0-4])$' then return not moderate or tier='admin'; end if;
 if place !~ '^(session|team):[a-f0-9-]{36}:([0-9]|1[0-9]|2[0-4])$' then return false; end if;
 group_id:=split_part(place,':',2)::uuid;area:=split_part(place,':',3)::int;
 if split_part(place,':',1)='session' then
  return exists(select from ny_lab.agenda15 a where a.id=group_id and a.live
    and (a.config->>'start')::int=area and (ny_lab.leads15(a.director) or
     (not moderate and ny_lab.enrolled15(a.id) and (not writing or a.status='ready'))));
 end if;
 return area=7 and (not moderate or tier='admin') and exists(
   select from ny_lab.bases15 t join public.profiles p on p.id=auth.uid() and p.faccao_id=t.faction
   where t.id=group_id and (t.host=p.id or exists(select from ny_lab.invites15 i
    where i.team=t.id and i.member=p.id and i.answer='accepted')));
end
$$;

create function public.ny_lab_direct_v15(op text,item jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 who uuid:=auth.uid(); tier text:=ny_lab.role15(); faction_id text; sid uuid; dest uuid;
 a ny_lab.agenda15%rowtype; cfg jsonb; result jsonb; team_id uuid; targets uuid[];
begin
 if tier is null or item is null or jsonb_typeof(item)<>'object' or octet_length(item::text)>4096 then raise insufficient_privilege;end if;
 select faccao_id into faction_id from public.profiles where id=who;
 if op in ('save','pause','resume','end','narrate') then
  sid:=(item->>'id')::uuid;
  perform pg_advisory_xact_lock(hashtext('stage15'),hashtext(sid::text));
  select * into a from ny_lab.agenda15 where id=sid;
  if not found or not ny_lab.leads15(a.director) then raise insufficient_privilege;end if;
  if a.revision is distinct from (item->>'revision')::int then return '{"error":"stale"}';end if;
  if op='save' then
   dest:=case when tier='admin' then nullif(item->>'director','')::uuid else a.director end;
   if dest is not null and not exists(select from public.profiles where id=dest and rank='alpha')
    then raise insufficient_privilege;end if;
   cfg:=item->'config';
   if not coalesce(jsonb_typeof(cfg)='object' and item->>'kind' in ('saga','event','tie')
    and cfg->>'start' ~ '^([0-3]|[89]|1[0-9]|2[0-4])$'
    and cfg->>'period' in ('Dia','Tarde','Entardecer','Noite','Meio-dia','Amanhecer','Madrugada','Ciclo automático')
    and cfg->>'climate' in ('Limpo','Garoa','Chuva','Tempestade','Ventania','Neve','Nevasca','Névoa','Tempestade de areia')
    and cfg->>'effect' in ('none','hex','space','damage','cosmic')
    and cfg->>'population' in ('0','3','5','8') and cfg->>'risk' ~ '^[0-5]$'
    and jsonb_typeof(cfg->'intro')='string' and char_length(cfg->>'intro')<=200,false)
    then return '{"error":"invalid"}';end if;
   cfg:=jsonb_build_object('start',(cfg->>'start')::int,'period',cfg->>'period','climate',cfg->>'climate',
    'effect',cfg->>'effect','population',(cfg->>'population')::int,'risk',(cfg->>'risk')::int,'intro',cfg->>'intro');
   insert into ny_lab.stage15 as st(sid,director,kind,config) values(a.id,dest,item->>'kind',cfg)
    on conflict on constraint stage15_pkey do update set director=excluded.director,kind=excluded.kind,
     config=excluded.config,revision=st.revision+1;
  else
   if not a.live then raise insufficient_privilege;end if;
   if op='narrate' and (a.status='paused' or not coalesce(jsonb_typeof(item->'text')='string'
      and char_length(btrim(item->>'text')) between 1 and 200,false)) then return '{"error":"invalid"}';end if;
   insert into ny_lab.stage15(sid,kind,config) values(a.id,a.kind,a.config) on conflict do nothing;
   update ny_lab.stage15 st set status=case op when 'pause' then 'paused' when 'resume' then 'ready'
    when 'end' then 'ended' else st.status end,revision=a.revision+1,
    cue=case when op='narrate' then item->>'text' else st.cue end,
    cue_id=st.cue_id+case when op='narrate' then 1 else 0 end where st.sid=a.id;
  end if;
 elsif op='invite' then
  perform pg_advisory_xact_lock(hashtext('team15'),hashtext(who::text));
  if faction_id is null or jsonb_typeof(item->'ids') is distinct from 'array' then raise insufficient_privilege;end if;
  select array_agg(distinct z::uuid) into targets from jsonb_array_elements_text(item->'ids') z;
  if jsonb_array_length(item->'ids')<>9 or cardinality(targets)<>9 or who=any(targets)
     or (select count(*) from public.profiles p cross join ny_lab.gate15 g where p.id=any(targets)
       and p.faccao_id=faction_id and (p.rank='admin' or g.audience='open' and p.rank in ('alpha','sigma','player') or g.audience='pilot' and p.rank in ('alpha','sigma')))<>9
   then return '{"error":"team"}';end if;
  update ny_lab.teams15 set closed=true where host=who and not closed and faction<>faction_id;
  if exists(select from ny_lab.teams15 where host=who and not closed) then return '{"error":"exists"}';end if;
  insert into ny_lab.teams15(host,faction) values(who,faction_id) returning id into team_id;
  insert into ny_lab.invites15(team,member) select team_id,unnest(targets);
 elsif op in ('accept','decline','close') then
  team_id:=(item->>'id')::uuid;
  perform 1 from ny_lab.teams15 where id=team_id and not closed and faction=faction_id for update;
  if not found then raise insufficient_privilege; end if;
  if op='close' then
   update ny_lab.teams15 set closed=true where id=team_id and host=who;
  else
   update ny_lab.invites15 set answer=case when op='accept' then 'accepted' else 'declined' end
     where team=team_id and member=who and answer='pending';
  end if;
  if not found then raise insufficient_privilege;end if;
 elsif op='candidates' then
  return jsonb_build_object('members',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.nome_jogador)
     order by p.nome_jogador) from public.profiles p cross join ny_lab.gate15 g
     where p.id<>who and p.faccao_id=faction_id and (p.rank='admin' or g.audience='open' and p.rank in ('alpha','sigma','player')
       or g.audience='pilot' and p.rank in ('alpha','sigma'))),'[]'::jsonb));
 elsif op='board' and tier in ('admin','alpha') then
  return jsonb_build_object('agenda',coalesce((select jsonb_agg(to_jsonb(g)||jsonb_build_object(
    'players',(select count(*) from sessions_private.inscricoes i where i.sessao_id=g.id),
    'present',(select count(distinct v.owner_id) from ny_lab.presence15 v where v.room='session:'||g.id::text||':'||(g.config->>'start')
     and v.touched>now()-interval '45 seconds')) order by g.starts)
    from ny_lab.agenda15 g where ny_lab.leads15(g.director)),'[]'::jsonb),
   'masters',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.nome_jogador))
    from public.profiles p where p.rank='alpha' and tier='admin'),'[]'::jsonb));
 elsif op is distinct from 'list' then raise insufficient_privilege;
 end if;

 select jsonb_build_object('role',tier,'faction',(select nome from public.faccao where id=faction_id),
   'sessions',coalesce((select jsonb_agg((to_jsonb(g)-'director')||jsonb_build_object(
     'enrolled',ny_lab.enrolled15(g.id),'lead',ny_lab.leads15(g.director)) order by g.starts)
    from ny_lab.agenda15 g where g.live and (ny_lab.enrolled15(g.id) or ny_lab.leads15(g.director))),'[]'::jsonb),
   'next',coalesce((select least(12,extract(epoch from min(g.starts)-statement_timestamp()))
    from ny_lab.agenda15 g where not g.live and ny_lab.enrolled15(g.id)),12),
   'teams',coalesce((select jsonb_agg(jsonb_build_object('id',b.id,'title',b.title,'owner',b.host=who,
    'name',h.nome_jogador,'answer',case when b.host=who then 'accepted' else i.answer end,
    'accepted',1+(select count(*) from ny_lab.invites15 j join public.profiles m on m.id=j.member
     where j.team=b.id and j.answer='accepted' and m.faccao_id=b.faction)))
    from ny_lab.bases15 b join public.profiles h on h.id=b.host
    left join ny_lab.invites15 i on i.team=b.id and i.member=who
    where b.faction=faction_id and (b.host=who or i.answer in ('pending','accepted'))),'[]'::jsonb))
 into result;
 return result;
end
$$;
-- RLS is checked on subscribe. A private broadcast writer owns precisely
-- its motion topic. The shared room only accepts Presence from clients.
create function ny_lab.can_stream15(topic text, ext text, writing boolean)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(
  select from ny_lab.presence15 v where v.owner_id=auth.uid() and ny_lab.allowed15(v.room) and v.touched>now()-interval '65 seconds'
  and (
   (topic='ny15:'||v.room and (ext='presence' or (ext='broadcast' and not writing)))
   or (ext='broadcast' and exists(
     select from ny_lab.presence15 p where p.room=v.room and p.touched>now()-interval '65 seconds'
     and topic='ny15:'||v.room||':'||p.peer::text and (not writing or p.owner_id=auth.uid())
   ))
  )
 )
$$;
revoke all on function ny_lab.can_stream15(text,text,boolean) from public,anon;
grant execute on function ny_lab.can_stream15(text,text,boolean) to authenticated;
create policy ny15_read on realtime.messages for select to authenticated
 using(case when (select realtime.topic()) like 'ny15:%' then ny_lab.can_stream15((select realtime.topic()),extension::text,false) else false end);
create policy ny15_write on realtime.messages for insert to authenticated
 with check(case when (select realtime.topic()) like 'ny15:%' then ny_lab.can_stream15((select realtime.topic()),extension::text,true) else false end);

create function public.ny_lab_social_v15(op text, ticket uuid, place text, item jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 who uuid:=auth.uid(); me ny_lab.presence15%rowtype; msg ny_lab.chat%rowtype;
 result jsonb; event jsonb; txt text; stamp timestamptz:=clock_timestamp();
begin
 if who is null or ticket is null or octet_length(item::text)>2048 then raise insufficient_privilege; end if;
 if op='leave' then
  delete from ny_lab.presence15 where token=ticket and owner_id=who and room=place;return '{}';
 end if;
 if not ny_lab.allowed15(place,op='remove',op='say') then
  if op='say' and ny_lab.allowed15(place) then return '{"error":"paused"}';end if;
  raise insufficient_privilege;
 end if;
 perform pg_advisory_xact_lock(hashtext('ny_lab15'),hashtext(who::text));
 if op='join' then
  delete from ny_lab.presence15 where touched<stamp-interval '65 seconds';
  if (select count(*) from ny_lab.presence15 where owner_id=who and token<>ticket)>=2
  then return '{"error":"limit"}'; end if;
  insert into ny_lab.presence15(token,owner_id,room,touched) values(ticket,who,place,stamp)
  on conflict(token) do update set room=excluded.room,touched=stamp
   where ny_lab.presence15.owner_id=who;
 end if;
 select * into me from ny_lab.presence15 where owner_id=who and token=ticket and room=place
  and touched>stamp-interval '65 seconds' for update;
 if not found then raise insufficient_privilege; end if;
 if op in ('join','pulse','peers') then
  if op='pulse' then update ny_lab.presence15 set touched=stamp where token=ticket;end if;
  select jsonb_build_object('me',me.peer,'peers',jsonb_agg(peer)) into result
  from ny_lab.presence15 where room=place and touched>stamp-interval '65 seconds';
  return result;
 elsif op='read' then
  select case when removed_at is not null then jsonb_build_object('removed',id)
   else jsonb_build_object('id',id,'peer',peer,'avatar',avatar,'mode',mode,'body',body,'style',style,'sent',sent) end into result
  from ny_lab.chat where room=place and id=(item->>'id')::bigint;
  return result;
 elsif op='history' then
  select coalesce(jsonb_agg(h order by h.id),'[]'::jsonb) into result from (
   select id,peer,avatar,mode,body,style,sent from ny_lab.chat
   where room=place and removed_at is null and id<coalesce((item->>'before')::bigint,9223372036854775807)
   order by id desc limit 60
  ) h;
  return result;
 elsif op='say' then
  txt:=btrim(item->>'body');
  if txt is null or txt !~ '[^[:space:]]' or char_length(txt)>200 or txt ~ '[[:cntrl:]]'
  then return '{"error":"text"}'; end if;
  if exists(select from ny_lab.presence15 where owner_id=who and spoke>stamp-interval '1500 milliseconds')
  then return '{"error":"slow"}';end if;
  update ny_lab.presence15 set spoke=stamp where token=ticket;
  insert into ny_lab.chat(room,peer,avatar,mode,body,style)
   values(place,me.peer,item->>'avatar',item->>'mode',txt,(item->>'style')::int) returning * into msg;
  event:=jsonb_build_object('id',msg.id,'peer',msg.peer,'avatar',msg.avatar,'mode',msg.mode,
     'body',msg.body,'style',msg.style,'sent',msg.sent);
 elsif op='remove' then
  update ny_lab.chat set removed_at=stamp,removed_by=who,body='[removida]'
   where room=place and id=(item->>'id')::bigint and removed_at is null returning * into msg;
  if not found then return '{"error":"missing"}';end if;
  event:=jsonb_build_object('removed',msg.id);
 else raise invalid_parameter_value;end if;
 perform realtime.send(jsonb_build_object('id',msg.id),'social','ny15:'||place,true);
 return event;
end
$$;
revoke all on function public.ny_lab_social_v15(text,uuid,text,jsonb) from public,anon;
grant execute on function public.ny_lab_social_v15(text,uuid,text,jsonb) to authenticated;
revoke all on ny_lab.gate15,ny_lab.stage15,ny_lab.teams15,ny_lab.invites15,ny_lab.presence15,ny_lab.agenda15,ny_lab.bases15 from public,anon,authenticated;
revoke all on function ny_lab.role15(),ny_lab.leads15(uuid),ny_lab.enrolled15(uuid),ny_lab.allowed15(text,boolean,boolean) from public,anon,authenticated;
revoke all on function public.ny_lab_access_v15(),public.ny_lab_direct_v15(text,jsonb) from public,anon,authenticated;
grant execute on function public.ny_lab_access_v15(),public.ny_lab_direct_v15(text,jsonb) to authenticated;
commit;
