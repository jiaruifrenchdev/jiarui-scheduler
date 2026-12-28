-- 20260606000007_no_student_access_expiry.sql
-- Students no longer get a 1-year access window at signup. access_expires_at
-- is now left NULL (no expiry) for every new student, same as admins — the
-- access-window feature is not in use, so nobody should auto-expire.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, wechat, role, access_expires_at)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'phone',
    new.raw_user_meta_data ->> 'wechat',
    'student',
    null
  );
  return new;
end;
$$;
