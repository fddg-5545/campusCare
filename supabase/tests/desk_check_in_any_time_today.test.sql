create extension if not exists pgtap with schema extensions;

begin;
select extensions.plan(1);

select extensions.ok(
  position(
    'if v_role = ''patient'' and ('
    in lower(pg_get_functiondef('public.check_in_opd_appointment(uuid)'::regprocedure))
  ) > 0,
  'appointment time window only restricts patient self-check-in'
);

select * from extensions.finish();
rollback;
