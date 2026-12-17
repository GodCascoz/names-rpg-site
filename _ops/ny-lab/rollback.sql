-- Desativa e preserva os registros para revisão. Não apaga convites.
begin;
update ny_lab.release set enabled=false;
revoke execute on function public.ny_lab_v1() from authenticated;
commit;
