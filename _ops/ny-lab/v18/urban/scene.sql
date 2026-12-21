-- Additive dependency of the experimental preview. The existing v17 entry
-- point still owns admission, ticket binding, chat history and motion.
create table ny_lab.scene18(
 room text primary key, revision bigint not null, sky jsonb, fx jsonb,
 last_command uuid not null
);
alter table ny_lab.scene18 enable row level security;
revoke all on ny_lab.scene18 from public,anon,authenticated;

create function ny_lab.valid_scene18(kind text, v jsonb) returns boolean
language plpgsql immutable set search_path='' as $$
begin
 if kind is null or kind not in ('sky','fx') or v is null then return false;end if;
 if v='null'::jsonb then return true;end if;
 if jsonb_typeof(v)<>'object' or octet_length(v::text)>384 then return false;end if;
 if kind='sky' then
  return coalesce(v-array['period','climate','intensity']='{}'::jsonb
   and v->>'period' in ('Dia','Tarde','Entardecer','Noite','Meio-dia','Amanhecer','Madrugada','Ciclo automático')
   and v->>'climate' in ('Limpo','Garoa','Chuva','Tempestade','Ventania','Neve','Nevasca','Névoa','Tempestade de areia','Inverno')
   and jsonb_typeof(v->'intensity')='number' and (v->>'intensity')::numeric between 0 and 100
   and mod((v->>'intensity')::numeric,5)=0,false);
 end if;
 return coalesce(v-array['mode','mix','span','x','y']='{}'::jsonb
  and v->>'mode' in ('damage','quake','tsunami','hurricane','meteors','eruption','seaquake')
  and jsonb_typeof(v->'mix')='number' and (v->>'mix')::numeric between 10 and 100
  and mod((v->>'mix')::numeric,5)=0 and jsonb_typeof(v->'span')='number' and v->>'span' in ('0','5','12','30')
  and jsonb_typeof(v->'x')='number' and (v->>'x')::numeric between 0 and 1536
  and jsonb_typeof(v->'y')='number' and (v->>'y')::numeric between 0 and 1024,false);
exception when invalid_text_representation or numeric_value_out_of_range then return false;
end
$$;
revoke all on function ny_lab.valid_scene18(text,jsonb) from public,anon,authenticated;

create function public.ny_lab_sync_scene_v18(ticket uuid,place text,item jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 reply jsonb; cmd jsonb:=item->'sceneCmd'; kind text:=cmd->>'kind'; v jsonb:=cmd->'value';
 state ny_lab.scene18%rowtype; rev bigint; outcome text; stamp bigint;
begin
 reply:=public.ny_lab_sync_v17(ticket,place,item);
 if reply ? 'error' then return reply;end if;
 if cmd is not null then
  if place like 'team:%' or not ny_lab.allowed15(place,true,true) then
   outcome:='denied';
  elsif not coalesce(cmd->>'id' ~ '^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$'
    and ny_lab.valid_scene18(kind,v),false) then
   outcome:='invalid';
  else
   -- Serialize edits only. A repeated delivery cannot restart a timed effect.
   perform pg_advisory_xact_lock(hashtext('scene18'),hashtext(place));
   select * into state from ny_lab.scene18 where room=place;
   rev:=coalesce(state.revision,0);
   if state.last_command=(cmd->>'id')::uuid then outcome:='ok';
   elsif cmd->'base' is distinct from to_jsonb(rev) then outcome:='stale';
   else
    stamp:=floor(extract(epoch from clock_timestamp())*1000);
    v:=nullif(v,'null'::jsonb)||jsonb_build_object('start',stamp,'rev',rev+1);
    insert into ny_lab.scene18(room,revision,sky,fx,last_command)
     values(place,rev+1,case when kind='sky' then v else state.sky end,
      case when kind='fx' then v else state.fx end,(cmd->>'id')::uuid)
     on conflict(room) do update set revision=excluded.revision,sky=excluded.sky,
      fx=excluded.fx,last_command=excluded.last_command;
    outcome:='ok';
   end if;
  end if;
  reply:=reply||jsonb_build_object('sceneAck',outcome);
 end if;
 select * into state from ny_lab.scene18 where room=place;
 rev:=coalesce(state.revision,0);
 if item->'sceneRev' is distinct from to_jsonb(rev) or item->'join'='true'::jsonb or cmd is not null then
  stamp:=floor(extract(epoch from clock_timestamp())*1000);
  if (state.fx->>'span')::int>0 and stamp>=(state.fx->>'start')::bigint+1000*(state.fx->>'span')::int
   then state.fx:=null;end if;
  reply:=reply||jsonb_build_object('scene',jsonb_build_object('rev',rev,'sky',state.sky,'fx',state.fx,'now',stamp));
 end if;
 return reply;
end
$$;
revoke all on function public.ny_lab_sync_scene_v18(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.ny_lab_sync_scene_v18(uuid,text,jsonb) to authenticated;
