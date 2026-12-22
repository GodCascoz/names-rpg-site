-- Fase 18, experimental. Install before the social pulse function.
-- Only the current version of each sheet is addressable. No project JSON, map or URL.
create table ny_lab.avatar18(
 sheet uuid primary key references public.fichas(id) on delete cascade,
 holder uuid not null references public.profiles(id) on delete cascade,
 version uuid not null default gen_random_uuid(),
 rig jsonb not null check(octet_length(rig::text)<=2048),
 atlas bytea not null check(octet_length(atlas) between 45 and 1048576)
);
alter table ny_lab.avatar18 enable row level security;
revoke all on ny_lab.avatar18 from public,anon,authenticated;

create function public.ny_lab_avatar18(op text,ticket uuid,place text,item jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 who uuid:=auth.uid(); tier text:=ny_lab.role15(); result jsonb; target uuid; owner_key uuid;
 prior uuid; fresh uuid; image bytea; spec jsonb; entry jsonb; i int; b jsonb;
begin
 if who is null or tier is null or jsonb_typeof(item) is distinct from 'object' then raise insufficient_privilege;end if;
 if op='read' then
  if not (tier in ('admin')) or not ny_lab.allowed15(place) or ticket is null
   or not exists(select from ny_lab.presence15 p join ny_lab.frame17 f using(token)
    where p.owner_id=who and p.token=ticket and p.room=place and f.room=place and p.touched>now()-interval '40 seconds')
   then raise insufficient_privilege;end if;
  select jsonb_build_object('version',a.version,'rig',a.rig,'png',encode(a.atlas,'base64')) into result
   from ny_lab.frame17 f join ny_lab.presence15 p using(token)
   join public.fichas h on h.id=f.persona and h.owner_id=p.owner_id
   join public.ficha_triagem t on t.ficha_id=h.id and t.status='aprovada'
   join ny_lab.avatar18 a on a.sheet=h.id and a.holder=h.owner_id
   where f.seat=(item->>'seat')::bigint and a.version=(item->>'version')::uuid
    and f.room=place and p.room=place and p.touched>now()-interval '40 seconds';
  if result is null then raise insufficient_privilege; end if;
  return result;
 end if;
 if tier<>'admin' then raise insufficient_privilege;end if;
 if op='list' then
  select coalesce(jsonb_agg(jsonb_build_object('sheet',h.id,'version',a.version,
    'label',left(coalesce(nullif(btrim(h.titulo),''),'Sem codinome'),80)||' · '||coalesce(p.nome_jogador,'Jogador'))
    order by h.titulo,h.id),'[]') into result
   from public.fichas h join public.ficha_triagem t on t.ficha_id=h.id and t.status='aprovada'
   join public.profiles p on p.id=h.owner_id left join ny_lab.avatar18 a on a.sheet=h.id;
  return result;
 end if;
 if op is distinct from 'publish' or not item ? 'expected' then raise insufficient_privilege;end if;
 target:=(item->>'sheet')::uuid;
 -- Serialize competing editors, including the first publication.
 select h.owner_id into owner_key from public.fichas h join public.ficha_triagem t on t.ficha_id=h.id
  where h.id=target and t.status='aprovada' for update of h,t;
 if not found or owner_key is null then raise insufficient_privilege;end if;
 select version into prior from ny_lab.avatar18 where sheet=target;
 if prior is distinct from (item->>'expected')::uuid then return '{"error":"stale"}';end if;
 spec:=item->'rig';b:=spec->'body';
 if (jsonb_typeof(spec)='object' and spec-'body'-'gear'-'sizes'='{}'::jsonb
  and octet_length(spec::text)<=2048 and jsonb_array_length(b)=6
  and (b->>0)::numeric between .4 and 4 and (b->>1)::numeric between .6 and 1.6
  and (b->>2)::numeric between .25 and .66 and (b->>3)::numeric between .12 and .45
  and (b->>2)::numeric+(b->>3)::numeric<.96 and (b->>4)::numeric between .2 and .8
  and (b->>5)::numeric between .7 and 1.4 and jsonb_array_length(spec->'gear')=5
  and jsonb_array_length(spec->'sizes')=13 and length(item->>'png')<=1398104) is not true
  then raise invalid_parameter_value;end if;
 for i in 0..12 loop
  entry:=spec->'sizes'->i;
  if (jsonb_array_length(entry)=2 and ((entry->>0)::integer between 1 and 192 and (entry->>1)::integer between 1 and 192
   or i>=8 and entry='[0,0]'::jsonb)) is not true then raise invalid_parameter_value;end if;
  if i>=8 then
   entry:=spec->'gear'->(i-8);
   if (jsonb_array_length(entry)=4 and (entry->>0)::numeric between -1 and 1 and (entry->>1)::numeric between -.5 and 1.5
    and (entry->>2)::numeric between .05 and 2 and jsonb_typeof(entry->3)='boolean') is not true then raise invalid_parameter_value;end if;
  end if;
 end loop;
 image:=decode(item->>'png','base64');
 -- Fixed RGBA PNG, 768 x 768. Decode in the client as an image, never as markup.
 if substring(image from 1 for 26) is distinct from decode('89504e470d0a1a0a0000000d4948445200000300000003000806','hex')
  or substring(image from octet_length(image)-11)<>decode('0000000049454e44ae426082','hex') then raise invalid_parameter_value;end if;
 insert into ny_lab.avatar18(sheet,holder,rig,atlas) values(target,owner_key,spec,image)
 on conflict(sheet) do update set holder=excluded.holder,version=excluded.version,rig=excluded.rig,atlas=excluded.atlas
 returning version into fresh;
 return jsonb_build_object('version',fresh);
end $$;
revoke all on function public.ny_lab_avatar18(text,uuid,text,jsonb) from public,anon;
grant execute on function public.ny_lab_avatar18(text,uuid,text,jsonb) to authenticated;
