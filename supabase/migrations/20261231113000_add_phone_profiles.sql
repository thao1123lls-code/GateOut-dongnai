alter table public.profiles
 add column if not exists phone text;

create unique index if not exists profiles_phone_unique
 on public.profiles(phone)
 where phone is not null;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
 new_role text;
 new_phone text;
begin
 new_role := case
  when upper(coalesce(new.raw_user_meta_data->>'role',''))='MERCHANT' then 'MERCHANT'
  else 'PASSENGER'
 end;
 new_phone := nullif(coalesce(new.phone,new.raw_user_meta_data->>'phone'),'');

 insert into public.profiles (id,email,full_name,phone,role)
 values (
  new.id,
  new.email,
  nullif(coalesce(new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name'),''),
  new_phone,
  new_role
 )
 on conflict (id) do update set
  email=excluded.email,
  full_name=coalesce(excluded.full_name,public.profiles.full_name),
  phone=coalesce(excluded.phone,public.profiles.phone);
 return new;
end
$$;
