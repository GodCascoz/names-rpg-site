-- Pending final rollout. Expand only the existing room allowlist.
-- Preserve the current function body, ownership and grants, including any later fixes.
do $migration$
declare
 definition text := pg_get_functiondef('public.ny_lab_social_v5(text,uuid,text,jsonb)'::regprocedure);
 old_rule text := '^(t[0-9a-f]{32}-)?[0-7]$';
 new_rule text := '^(t[0-9a-f]{32}-)?([0-9]|10)$';
begin
 if position(new_rule in definition)>0 then return; end if;
 if position(old_rule in definition)=0 then
   raise exception 'Regra de ambientes diferente da esperada. Revisar antes da implantação.';
 end if;
 execute replace(definition,old_rule,new_rule);
end
$migration$;
