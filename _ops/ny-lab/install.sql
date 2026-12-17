-- Instalação única em ambiente autorizado. Sem mudanças nas tabelas do site.
begin;
create schema ny_lab;
revoke all on schema ny_lab from public, anon, authenticated;
grant usage on schema ny_lab to authenticated;

create table ny_lab.release (
  version smallint primary key check (version = 1),
  enabled boolean not null default false,
  briefing text not null check (char_length(briefing) between 1 and 360)
);
insert into ny_lab.release (version,briefing) values
 (1,'O laboratório está pronto para testar o acesso. As salas, fichas e conversas do Modo Jogador permanecem separadas deste ambiente.');

alter table ny_lab.release enable row level security;
revoke all on ny_lab.release from public, anon, authenticated;
grant select on ny_lab.release to authenticated;
create policy omega_only on ny_lab.release for select to authenticated
 using (enabled and (select auth.jwt()->'app_metadata'->>'provider')='custom:discord-identify'
        and exists (select 1 from public.profiles p
                    where p.id=(select auth.uid()) and p.rank='admin'));

-- O servidor valida o perfil e o provedor. Nenhum parâmetro de identidade.
create function public.ny_lab_v1() returns jsonb
 language sql stable security invoker set search_path = ''
as $lab$
 select jsonb_build_object(
   'version', r.version, 'briefing', r.briefing, 'uid', p.id,
   'access', 'omega', 'ttl', 60
 )
 from ny_lab.release r
 join public.profiles p on p.id = (select auth.uid())
 where r.version=1 and r.enabled and p.rank='admin'
   and (select auth.jwt()->'app_metadata'->>'provider')='custom:discord-identify';
$lab$;
revoke execute on function public.ny_lab_v1() from public, anon, authenticated;
grant execute on function public.ny_lab_v1() to authenticated;
commit;
