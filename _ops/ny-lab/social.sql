-- Phase 5. No grants on game tables, no changes to production chat or public channels.
create table ny_lab.visits(
 token uuid primary key, owner_id uuid not null, peer uuid not null unique default gen_random_uuid(),
 room text not null, touched timestamptz not null default now(), spoke timestamptz
);
create index visits_v5_owner on ny_lab.visits(owner_id,touched);
create table ny_lab.chat(
 id bigint generated always as identity primary key, room text not null, peer uuid not null,
 avatar text not null check(avatar in ('axoloteu','axio','morrigan')),
 mode text not null check(mode in ('fala','pensamento','acao','off')),
 body text not null check(char_length(body) between 1 and 200),
 style int not null check(style between 0 and 3), sent timestamptz not null default now(),
 removed_at timestamptz, removed_by uuid
);
create index chat_v5_room on ny_lab.chat(room,id desc);
alter table ny_lab.visits enable row level security;
alter table ny_lab.chat enable row level security;
revoke all on ny_lab.visits,ny_lab.chat from public,anon,authenticated;

-- RLS is checked on subscribe. A private broadcast writer owns precisely
-- its motion topic. The shared room only accepts Presence from clients.
create function ny_lab.can_stream(topic text, ext text, writing boolean)
returns boolean language sql stable security definer set search_path='' as $$
 select public.ny_lab_v1() is not null and exists(
  select from ny_lab.visits v where v.owner_id=auth.uid() and v.touched>now()-interval '65 seconds'
  and (
   (topic='ny5:'||v.room and (ext='presence' or (ext='broadcast' and not writing)))
   or (ext='broadcast' and exists(
     select from ny_lab.visits p where p.room=v.room and p.touched>now()-interval '65 seconds'
     and topic='ny5:'||v.room||':'||p.peer::text and (not writing or p.owner_id=auth.uid())
   ))
  )
 )
$$;
revoke all on function ny_lab.can_stream(text,text,boolean) from public,anon;
grant execute on function ny_lab.can_stream(text,text,boolean) to authenticated;
create policy ny5_read on realtime.messages for select to authenticated
 using(case when (select realtime.topic()) like 'ny5:%' then ny_lab.can_stream((select realtime.topic()),extension::text,false) else false end);
create policy ny5_write on realtime.messages for insert to authenticated
 with check(case when (select realtime.topic()) like 'ny5:%' then ny_lab.can_stream((select realtime.topic()),extension::text,true) else false end);

create function public.ny_lab_social_v5(op text, ticket uuid, place text, item jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 who uuid:=auth.uid(); me ny_lab.visits%rowtype; msg ny_lab.chat%rowtype;
 result jsonb; event jsonb; txt text; stamp timestamptz:=clock_timestamp();
begin
 if who is null or public.ny_lab_v1() is null or ticket is null or place is null
    or place !~ '^(t[0-9a-f]{32}-)?[0-7]$' or octet_length(item::text)>2048
 then raise insufficient_privilege; end if;
 perform pg_advisory_xact_lock(hashtext('ny_lab5'),hashtext(who::text));
 if op='join' then
  delete from ny_lab.visits where touched<stamp-interval '65 seconds';
  if (select count(*) from ny_lab.visits where owner_id=who and token<>ticket)>=2
  then return '{"error":"limit"}'; end if;
  insert into ny_lab.visits(token,owner_id,room) values(ticket,who,place)
  on conflict(token) do update set room=excluded.room,touched=stamp
   where ny_lab.visits.owner_id=who;
 end if;
 select * into me from ny_lab.visits where owner_id=who and token=ticket and room=place
  and touched>stamp-interval '65 seconds' for update;
 if not found then raise insufficient_privilege; end if;
 if op='leave' then
  delete from ny_lab.visits where token=ticket;return '{}';
 elsif op in ('join','pulse','peers') then
  if op='pulse' then update ny_lab.visits set touched=stamp where token=ticket;end if;
  select jsonb_build_object('me',me.peer,'peers',jsonb_agg(peer)) into result
  from ny_lab.visits where room=place and touched>stamp-interval '65 seconds';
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
  if exists(select from ny_lab.visits where owner_id=who and spoke>stamp-interval '1500 milliseconds')
  then return '{"error":"slow"}';end if;
  update ny_lab.visits set spoke=stamp where token=ticket;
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
 perform realtime.send(event,'social','ny5:'||place,true);
 return event;
end
$$;
revoke all on function public.ny_lab_social_v5(text,uuid,text,jsonb) from public,anon;
grant execute on function public.ny_lab_social_v5(text,uuid,text,jsonb) to authenticated;
