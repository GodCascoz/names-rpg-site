-- Pending final deployment. Supersedes room patches for phases 7 through 9.
do $migration$
declare
 definition text := pg_get_functiondef('public.ny_lab_social_v5(text,uuid,text,jsonb)'::regprocedure);
 previous text;
 target text := '^(t[0-9a-f]{32}-)?([0-9]|1[0-9]|2[0-4])$';
begin
 if position(target in definition)>0 then return; end if;
 foreach previous in array array['^(t[0-9a-f]{32}-)?[0-7]$','^(t[0-9a-f]{32}-)?([0-9]|10)$','^(t[0-9a-f]{32}-)?([0-9]|1[0-5])$','^(t[0-9a-f]{32}-)?([0-9]|1[0-9]|2[0-3])$'] loop
  if position(previous in definition)>0 then
   execute replace(definition,previous,target);
   return;
  end if;
 end loop;
 raise exception 'Regra de ambientes desconhecida. Revisar antes da implantação.';
end
$migration$;
