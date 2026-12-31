create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_role text := 'PASSENGER';
  new_full_name text;
begin
  new_full_name := nullif(btrim(coalesce(
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'name',
    ''
  )),'');

  if new.raw_app_meta_data->>'provider' = 'email'
     and upper(coalesce(new.raw_user_meta_data->>'requested_role','')) = 'MERCHANT'
  then
    new_role := 'MERCHANT';
  end if;

  insert into public.profiles (
    id,email,full_name,role,phone,merchant_id,
    shop_name,shop_address,shop_phone,is_shop_open
  )
  values (
    new.id,
    new.email,
    new_full_name,
    new_role,
    nullif(coalesce(new.raw_user_meta_data->>'phone',new.phone,''),''),
    case when new_role='MERCHANT' then 'locan' else null end,
    nullif(btrim(coalesce(new.raw_user_meta_data->>'shop_name','')),''),
    nullif(btrim(coalesce(new.raw_user_meta_data->>'shop_address','')),''),
    nullif(btrim(coalesce(new.raw_user_meta_data->>'shop_phone','')),''),
    true
  )
  on conflict (id) do update set
    email=excluded.email,
    full_name=coalesce(excluded.full_name,public.profiles.full_name),
    phone=coalesce(excluded.phone,public.profiles.phone),
    role=public.profiles.role,
    merchant_id=coalesce(public.profiles.merchant_id,excluded.merchant_id),
    shop_name=coalesce(excluded.shop_name,public.profiles.shop_name),
    shop_address=coalesce(excluded.shop_address,public.profiles.shop_address),
    shop_phone=coalesce(excluded.shop_phone,public.profiles.shop_phone);
  return new;
end
$$;
