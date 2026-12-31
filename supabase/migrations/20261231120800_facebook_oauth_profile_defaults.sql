create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
 new_role text;
begin
 new_role := case
  when new.raw_app_meta_data->>'provider'='facebook' then 'PASSENGER'
  when new.raw_app_meta_data->>'provider'='email'
   and upper(coalesce(new.raw_user_meta_data->>'role',''))='MERCHANT' then 'MERCHANT'
  else 'PASSENGER'
 end;

 insert into public.profiles (id,email,full_name,role)
 values (
  new.id,
  new.email,
  nullif(btrim(coalesce(new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name','')),''),
  new_role
 )
 on conflict (id) do nothing;
 return new;
end
$$;
