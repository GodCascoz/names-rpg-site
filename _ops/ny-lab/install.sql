-- Instalação única em ambiente autorizado. Sem mudanças nas tabelas do site.
begin;
create schema ny_lab;
revoke all on schema ny_lab from public, anon, authenticated;
grant usage on schema ny_lab to authenticated;

create table ny_lab.testers (
  user_id uuid primary key,
  expires_at timestamptz not null
);
create table ny_lab.release (
  version smallint primary key check (version = 1),
  enabled boolean not null default false,
  briefing text not null check (char_length(briefing) between 1 and 360)
);
insert into ny_lab.release (version,briefing) values
 (1,'O laboratório está pronto para testar o acesso. As salas, fichas e conversas do Modo Jogador permanecem separadas deste ambiente.');

alter table ny_lab.release enable row level security;
alter table ny_lab.testers enable row level security;
revoke all on ny_lab.release, ny_lab.testers from public, anon, authenticated;
grant select on ny_lab.release, ny_lab.testers to authenticated;
create policy own_active_grant on ny_lab.testers for select to authenticated
 using (user_id = (select auth.uid()) and expires_at > statement_timestamp());
create policy authorized_release on ny_lab.release for select to authenticated
 using (enabled and exists (
   select 1 from public.profiles p
   where p.id = (select auth.uid())
   and (p.rank = 'admin' or exists (
     select 1 from ny_lab.testers t where t.user_id = p.id
       and t.expires_at > statement_timestamp()
   ))
 ));

-- A API não aceita ID, rank ou nome de sala do navegador.
create function public.ny_lab_v1() returns jsonb
 language sql stable security invoker set search_path = ''
as $lab$
 select jsonb_build_object(
   'version', r.version, 'briefing', r.briefing, 'uid', p.id,
   'access', case when p.rank='admin' then 'omega' else 'tester' end,
   'ttl', case when p.rank='admin' then 60
      else least(60, floor(extract(epoch from (t.expires_at - statement_timestamp()))))::int end
 )
 from ny_lab.release r
 join public.profiles p on p.id = (select auth.uid())
 left join ny_lab.testers t on t.user_id=p.id
 where r.version=1 and r.enabled and (p.rank='admin' or t.expires_at > statement_timestamp());
$lab$;
revoke execute on function public.ny_lab_v1() from public, anon, authenticated;
grant execute on function public.ny_lab_v1() to authenticated;
commit;
