-- Fase 16. Instalação pendente após ny_lab_mundo_de_batalha_phase15_pilot.
-- Only a public character label travels with a message. No owner or sheet UUIDs in history.
begin;
create table ny_lab.byline16 (
 message_id bigint primary key references ny_lab.chat(id) on delete cascade,
 codename text not null check (char_length(codename) between 1 and 80),
 technique boolean not null
);
alter table ny_lab.byline16 enable row level security;
revoke all on ny_lab.byline16 from public,anon,authenticated;

create function public.ny_lab_persona_v16(op text,ticket uuid default null,place text default null,item jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 who uuid:=auth.uid(); result jsonb; sheet uuid; revision text; alias_name text;
 skill jsonb; source text; slot int; title text; payload jsonb; model text;
begin
 if ny_lab.role15() is null or who is null or jsonb_typeof(item) is distinct from 'object'
    or octet_length(item::text)>4096 then raise insufficient_privilege; end if;

 if op='list' then
  select coalesce(jsonb_agg(jsonb_build_object('id',f.id,
    'label',left(coalesce(nullif(btrim(f.titulo),''),'Sem codinome'),80))
    order by f.titulo,f.id),'[]'::jsonb) into result
  from public.fichas f join public.ficha_triagem t on t.ficha_id=f.id
  where f.owner_id=who and t.status='aprovada';
  return result;
 end if;
 -- v15 enforces room membership, current session status and history pagination.
 if op in ('history','read','remove') then
  result:=public.ny_lab_social_v15(op,ticket,place,item);
  if op='history' then
   select coalesce(jsonb_agg(case when b.message_id is null then e.value else
     e.value||jsonb_build_object('codename',b.codename,'technique',b.technique) end order by e.ord),'[]'::jsonb)
   into result from jsonb_array_elements(result) with ordinality e(value,ord)
   left join ny_lab.byline16 b on b.message_id=(e.value->>'id')::bigint;
  elsif op='read' and result ? 'id' then
   select jsonb_build_object('codename',b.codename,'technique',b.technique) into payload
    from ny_lab.byline16 b where b.message_id=(result->>'id')::bigint;
   result:=result||coalesce(payload,'{}'::jsonb);
  elsif op='remove' and result ? 'removed' then
   delete from ny_lab.byline16 where message_id=(result->>'removed')::bigint;
  end if;
  return result;
 end if;
 if op is null or op not in ('check','say','power') then raise insufficient_privilege; end if;
 sheet:=(item->>'sheet')::uuid;
 if op='power' then
  source:=item->>'source';
  if (item->>'slot') is null or item->>'slot' !~ '^[0-9]{1,5}$'
     or source is null or source not in ('expositor','habilidades_especie') then raise insufficient_privilege; end if;
  slot:=(item->>'slot')::int;
 end if;
 -- Actor identity is always derived from the current account and its approved sheet.
 select left(coalesce(nullif(btrim(f.titulo),''),'Sem codinome'),80),
   jsonb_build_array(f.updated_at,t.updated_at)::text,
   case source when 'expositor' then f.expositor->slot
               when 'habilidades_especie' then f.habilidades_especie->slot end
 into alias_name,revision,skill
 from public.fichas f join public.ficha_triagem t on t.ficha_id=f.id
 where f.id=sheet and f.owner_id=who and t.status='aprovada'
 for share of f,t;
 if not found or (item ? 'revision' and revision is distinct from item->>'revision') then
  return '{"error":"stale"}';
 end if;
 if op='check' then return jsonb_build_object('label',alias_name,'revision',revision); end if;
 if revision is distinct from item->>'revision' then return '{"error":"stale"}'; end if;
 model:=item->>'avatar';
 if model is null or model not in ('axoloteu','axio','morrigan') then raise insufficient_privilege; end if;
 if op='power' then
  title:=nullif(btrim(regexp_replace(skill->>'titulo','[[:cntrl:]]+',' ','g')),'');
  if title is null or (source='expositor' and coalesce(skill->>'categoria','') not in ('poder','habilidade','item'))
     or skill->>'titulo' is distinct from item->>'title' then return '{"error":"stale"}'; end if;
  payload:=jsonb_build_object('avatar',model,'mode','acao','style',2,'body','Usa '||left(title,190)||'.');
 else
  payload:=jsonb_build_object('avatar',model,'mode',item->>'mode','body',item->>'body','style',item->'style');
 end if;
 result:=public.ny_lab_social_v15('say',ticket,place,payload);
 if result ? 'id' then
  insert into ny_lab.byline16(message_id,codename,technique)
    values((result->>'id')::bigint,alias_name,op='power');
  return result||jsonb_build_object('codename',alias_name,'technique',op='power');
 end if;
 return result;
end
$$;
revoke all on function public.ny_lab_persona_v16(text,uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.ny_lab_persona_v16(text,uuid,text,jsonb) to authenticated;
commit;
