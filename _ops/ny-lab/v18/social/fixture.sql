-- Disposable PostgreSQL fixtures only. Mirror the site's existing RPC interfaces.
create table sessions_private.lacos(autor uuid,alvo uuid,aceito boolean default false,primary key(autor,alvo));
create table sessions_private.conversas_rp(id bigint generated always as identity,autor uuid,alvo uuid,tipo text,corpo text);
create table sessions_private.cartas(id int primary key,nome text);
create table sessions_private.trocas(id uuid default gen_random_uuid(),autor uuid,alvo uuid,oferta int,retorno int,estado text default 'aberta');
create table sessions_private.sample_cards(uid uuid,carta int);
create function sessions_private.posse(u uuid) returns table(carta int) language sql as $$select carta from sessions_private.sample_cards where uid=u$$;
create function public.negociar_carta(a text,i uuid,d uuid,c int) returns void language plpgsql as $$
begin
 if a='oferecer' and exists(select from sessions_private.posse(auth.uid()) where carta=c) then
 insert into sessions_private.trocas(autor,alvo,oferta) values(auth.uid(),d,c);
 else raise exception 'unsupported fixture';end if;
end $$;
create function public.rede_babilonia(p jsonb) returns jsonb language plpgsql as $$
declare u uuid:=auth.uid(); d uuid:=(p->>'to')::uuid;
begin
 if p->>'op'='pedir' then insert into sessions_private.lacos(autor,alvo) values(u,d);
 elsif p->>'op'='aceitar' then update sessions_private.lacos set aceito=true where autor=d and alvo=u;
 else
 if not exists(select from sessions_private.lacos where aceito and u in(autor,alvo) and d in(autor,alvo)) then raise insufficient_privilege;end if;
 if p->>'op'='enviar' then insert into sessions_private.conversas_rp(autor,alvo,tipo,corpo) values(u,d,'direta',p->>'text');end if;
 return (select coalesce(jsonb_agg(jsonb_build_object('id',id,'minha',autor=u,'corpo',corpo)),'[]') from sessions_private.conversas_rp where u in(autor,alvo) and d in(autor,alvo));
 end if;
 return '{}';
end $$;
