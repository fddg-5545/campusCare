create or replace function public.check_in_opd_appointment(
  p_appointment_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_role public.user_role;
  v_appointment public.appointments%rowtype;
  v_slot public.availability_slots%rowtype;
  v_queue_id uuid;
  v_queue_date date := (timezone('Asia/Kolkata', clock_timestamp()))::date;
  v_token_number integer;
  v_queue_order bigint;
begin
  if v_user_id is null then
    raise exception using message = 'Authentication required', errcode = '42501';
  end if;

  select profile.role into v_role
  from public.profiles as profile
  where profile.id = v_user_id;

  if v_role::text not in ('patient', 'opd_desk') then
    raise exception using message = 'Patient or OPD desk role required', errcode = '42501';
  end if;

  if p_appointment_id is null then
    raise exception using message = 'Appointment is required', errcode = '22023';
  end if;

  select appointment.*
  into v_appointment
  from public.appointments as appointment
  where appointment.id = p_appointment_id
  for update;

  if not found then
    raise exception using message = 'Appointment is unavailable', errcode = 'P0001';
  end if;

  select slot.*
  into v_slot
  from public.availability_slots as slot
  where slot.id = v_appointment.slot_id
  for update;

  if not found then
    raise exception using message = 'Appointment slot is unavailable', errcode = 'P0001';
  end if;

  if v_role = 'patient' and v_appointment.patient_id <> v_user_id then
    raise exception using message = 'You can only check in to your own appointment', errcode = '42501';
  end if;

  if (timezone('Asia/Kolkata', v_slot.slot_start))::date <> v_queue_date then
    raise exception using message = 'Appointment is not scheduled for today', errcode = 'P0001';
  end if;

  if v_role = 'patient' and (
    clock_timestamp() < v_slot.slot_start
      - make_interval(mins => public.appointment_check_in_before_minutes())
    or clock_timestamp() > v_slot.slot_start
      + make_interval(mins => public.appointment_check_in_after_minutes())
  ) then
    raise exception using message = 'Appointment check-in window is closed', errcode = 'P0001';
  end if;

  select entry.id into v_queue_id
  from public.opd_queue_entries as entry
  where entry.appointment_id = v_appointment.id
  limit 1;

  if v_queue_id is not null then
    return v_queue_id;
  end if;

  if v_appointment.status <> 'booked' then
    raise exception using message = 'Appointment cannot be checked in', errcode = 'P0001';
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(
      'campuscare:opd-queue:' || v_appointment.officer_id::text || ':' || v_queue_date::text,
      0
    )
  );

  v_token_number := public.next_token(v_appointment.officer_id);

  select coalesce(max(entry.queue_order), 0) + 1
  into v_queue_order
  from public.opd_queue_entries as entry
  where entry.officer_id = v_appointment.officer_id
    and entry.queue_date = v_queue_date;

  insert into public.opd_queue_entries (
    appointment_id, patient_id, officer_id, queue_date, token_number,
    queue_order, status, checked_in_at
  )
  values (
    v_appointment.id, v_appointment.patient_id, v_appointment.officer_id,
    v_queue_date, v_token_number, v_queue_order, 'waiting', clock_timestamp()
  )
  returning id into v_queue_id;

  update public.appointments
  set status = 'checked_in'
  where id = v_appointment.id;

  return v_queue_id;
end;
$$;

revoke all on function public.check_in_opd_appointment(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.check_in_opd_appointment(uuid) to authenticated;
