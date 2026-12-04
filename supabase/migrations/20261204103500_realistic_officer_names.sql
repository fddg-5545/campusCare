update public.profiles as profile
set full_name = seeded.full_name
from (
  values
    ('officer01@campuscare.test', 'Dr. Aarav Sharma', 'General Medicine', 'Health Centre - Room 102'),
    ('officer02@campuscare.test', 'Dr. Meera Nair', 'General Medicine', 'Health Centre - Room 104'),
    ('officer03@campuscare.test', 'Dr. Rohan Kapoor', 'Dental', 'Health Centre - Room 105'),
    ('officer04@campuscare.test', 'Dr. Ananya Verma', 'Dental', 'Health Centre - Room 106'),
    ('officer05@campuscare.test', 'Dr. Kavita Rao', 'Dental', 'Health Centre - Room 108'),
    ('officer06@campuscare.test', 'Dr. Amit Sinha', 'Dental', 'Health Centre - Room 109'),
    ('officer07@campuscare.test', 'Dr. Farah Khan', 'Dental', 'Health Centre - Room 110'),
    ('officer08@campuscare.test', 'Dr. Nitin Menon', 'Dental', 'Health Centre - Room 111')
) as seeded(email, full_name, department, room_label)
where lower(profile.email) = seeded.email
  and profile.role = 'medical_officer';

update public.officer_profiles as officer
set
  department_id = department.id,
  room_label = seeded.room_label
from public.profiles as profile
join (
  values
    ('officer01@campuscare.test', 'General Medicine', 'Health Centre - Room 102'),
    ('officer02@campuscare.test', 'General Medicine', 'Health Centre - Room 104'),
    ('officer03@campuscare.test', 'Dental', 'Health Centre - Room 105'),
    ('officer04@campuscare.test', 'Dental', 'Health Centre - Room 106'),
    ('officer05@campuscare.test', 'Dental', 'Health Centre - Room 108'),
    ('officer06@campuscare.test', 'Dental', 'Health Centre - Room 109'),
    ('officer07@campuscare.test', 'Dental', 'Health Centre - Room 110'),
    ('officer08@campuscare.test', 'Dental', 'Health Centre - Room 111')
) as seeded(email, department, room_label)
  on lower(profile.email) = seeded.email
join public.departments as department
  on department.name = seeded.department
where officer.profile_id = profile.id
  and profile.role = 'medical_officer';

drop policy if exists profiles_read_medical_officers on public.profiles;
create policy profiles_read_medical_officers
  on public.profiles for select to authenticated
  using (role = 'medical_officer');

create or replace view public.queue_board as
select
  queue_entry.token_number,
  queue_entry.status,
  officer.room_label as officer_room,
  officer_profile.full_name as officer_name
from public.opd_queue_entries as queue_entry
join public.officer_profiles as officer
  on officer.id = queue_entry.officer_id
join public.profiles as officer_profile
  on officer_profile.id = officer.profile_id
where queue_entry.queue_date = (timezone('Asia/Kolkata', now()))::date
  and queue_entry.status in ('waiting', 'called', 'in_consult');

revoke all on public.queue_board from public, anon, authenticated;
grant select on public.queue_board to anon, authenticated;
