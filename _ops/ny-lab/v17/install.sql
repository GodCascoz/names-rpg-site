-- Fase 17. Requer a Fase 15 e Persona v16. Não instala serviços externos.
begin;
-- One replaceable pose per tab. Never keep a trail of positions.
create unlogged table ny_lab.frame17(
 token uuid primary key references ny_lab.presence15(token) on delete cascade,
 seat bigint generated always as identity unique,
 room text not null, pose jsonb, written timestamptz
);
create index frames17_room on ny_lab.frame17(room);
-- One reference per message. A removal supersedes the previous reference.
create table ny_lab.change17(
 message_id bigint primary key references ny_lab.chat(id) on delete cascade,
 room text not null, revision bigint not null
);
create sequence ny_lab.revision17;
create index changes17_room on ny_lab.change17(room,revision);
alter table ny_lab.frame17 enable row level security;
alter table ny_lab.change17 enable row level security;
revoke all on ny_lab.frame17, ny_lab.change17 from public,anon,authenticated;
revoke all on sequence ny_lab.revision17 from public,anon,authenticated;
create function ny_lab.note17() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.room ~ '^(free|session|team):' then
  -- Serialize only writers of chat in the same room, never motion or readers.
  -- A cursor cannot jump over an uncommitted earlier revision.
  perform pg_advisory_xact_lock(hashtext('chat17'),hashtext(new.room));
  insert into ny_lab.change17(message_id,room,revision)
   values(new.id,new.room,nextval('ny_lab.revision17'))
   on conflict(message_id) do update set revision=excluded.revision;
 end if;
 return new;
end
$$;
revoke all on function ny_lab.note17() from public,anon,authenticated;
create trigger chat_delta17 after insert or update of removed_at on ny_lab.chat
 for each row execute function ny_lab.note17();

-- Wire tuple: sequence, model, x, y, target x/y (-1 for none), facing,
-- lift, pose, speed and aura. No arbitrary names, credentials or style strings.
create function ny_lab.packet17(a jsonb) returns boolean
language plpgsql immutable set search_path='' as $$
declare n numeric[];
begin
 if jsonb_typeof(a) is distinct from 'array' or octet_length(a::text)>256 then return false; end if;
 if jsonb_array_length(a)<>11 or exists(select from jsonb_array_elements(a) as e(v) where jsonb_typeof(v)<>'number')
 then return false;end if;
 select array_agg(v::numeric order by i) into n from jsonb_array_elements_text(a) with ordinality t(v,i);
 return n[1] between 1 and 9007199254740991 and n[1]=trunc(n[1])
  and n[2] in (0,1,2) and n[3] between 0 and 1536 and n[4] between 0 and 1024
  and ((n[5]=-1 and n[6]=-1) or (n[5] between 0 and 1536 and n[6] between 0 and 1024))
  and n[7] between 0 and 7 and n[7]=trunc(n[7]) and n[8] between 0 and 1.8
  and n[9] between 0 and 13 and n[9]=trunc(n[9])
  and (n[10] in (0,3.15,4.5,5.1) or n[10] between 1 and 1.5) and n[11] in (0,1);
end
$$;
revoke all on function ny_lab.packet17(jsonb) from public,anon,authenticated;

create function public.ny_lab_sync_v17(ticket uuid,place text,item jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 who uuid:=auth.uid(); stamp timestamptz:=clock_timestamp(); known jsonb:=coalesce(item->'known','{}');
 packet jsonb:=item->'pose'; initial boolean:=coalesce(item->'join'='true'::jsonb,false);
 cursor_in bigint:=coalesce((item->>'after')::bigint,0); cursor_out bigint;
 ids jsonb; changed jsonb; events jsonb; visit jsonb; me timestamptz;
begin
 if who is null or ticket is null or jsonb_typeof(item) is distinct from 'object'
    or octet_length(item::text)>8192 or jsonb_typeof(known)<>'object'
    or not ny_lab.allowed15(place) then raise insufficient_privilege;end if;
 if initial then
  visit:=public.ny_lab_social_v15('join',ticket,place);
  if visit ? 'error' then return visit;end if;
  delete from ny_lab.frame17 where token=ticket;
  insert into ny_lab.frame17(token,room) values(ticket,place);
  known:='{}';
 end if;
 select p.touched into me from ny_lab.presence15 p join ny_lab.frame17 f using(token)
  where p.token=ticket and p.owner_id=who and p.room=place and f.room=place
    and p.touched>stamp-interval '65 seconds';
 if not found then return '{"error":"expired"}';end if;
 if me<stamp-interval '16 seconds' then
  update ny_lab.presence15 set touched=stamp where token=ticket and owner_id=who and room=place;
 end if;
 if packet is not null and not ny_lab.packet17(packet) then raise invalid_parameter_value;end if;
 if packet is not null and (place not like 'session:%' or ny_lab.allowed15(place,false,true)) then
  update ny_lab.frame17 f set pose=packet,written=stamp where f.token=ticket and f.room=place
   and (f.written is null or (f.written<stamp-interval '125 milliseconds'
    and (f.pose->>0)::bigint<(packet->>0)::bigint));
  -- A lost HTTP response can replay a sequence already applied. Acknowledge it.
  if not found and not exists(select from ny_lab.frame17 f where f.token=ticket and f.room=place
    and (f.pose->>0)::bigint>=(packet->>0)::bigint) then packet:=null;end if;
 else packet:=null;
 end if;
 -- Return peer handles and only the versions missing at this particular client.
 select coalesce(jsonb_agg(f.seat order by f.seat),'[]'),coalesce(jsonb_agg(jsonb_build_array(f.seat,f.pose))
  filter(where f.pose is not null and (known->>f.seat::text) is distinct from (f.pose->>0)),'[]')
 into ids,changed from ny_lab.frame17 f join ny_lab.presence15 p using(token)
 where f.room=place and p.room=place and f.token<>ticket and p.touched>stamp-interval '40 seconds';
 if initial then
  -- Capture the watermark before reading history. Duplicates are safe by id.
  select coalesce(max(revision),0) into cursor_out from ny_lab.change17 where room=place;
  events:=public.ny_lab_persona_v16('history',ticket,place,'{}');
 else
  select coalesce(max(d.revision),cursor_in),
    coalesce(jsonb_agg(case when c.removed_at is not null then jsonb_build_object('removed',c.id)
    else jsonb_build_object('id',c.id,'peer',c.peer,'avatar',c.avatar,'mode',c.mode,'body',c.body,
      'style',c.style,'sent',c.sent,'codename',b.codename,'technique',b.technique) end order by d.revision),'[]')
  into cursor_out,events from (
    select revision,message_id from ny_lab.change17 where room=place and revision>cursor_in
    order by revision limit 60
  ) d join ny_lab.chat c on c.id=d.message_id and c.room=place
  left join ny_lab.byline16 b on b.message_id=c.id;
 end if;
 return jsonb_build_object('peers',ids,'updates',changed,'after',cursor_out,'events',events,
  'ack',packet->0,'full',not initial and jsonb_array_length(events)=60);
end
$$;
revoke all on function public.ny_lab_sync_v17(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.ny_lab_sync_v17(uuid,text,jsonb) to authenticated;
commit;
