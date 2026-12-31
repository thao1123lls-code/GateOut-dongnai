create extension if not exists pgcrypto;

alter table public.profiles
  add column if not exists shop_name text,
  add column if not exists shop_address text,
  add column if not exists shop_phone text,
  add column if not exists is_shop_open boolean default true;

alter table public.profiles alter column is_shop_open set default true;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid='public.profiles'::regclass and conname='profiles_role_check'
  ) then
    alter table public.profiles
      add constraint profiles_role_check check (role in ('PASSENGER','MERCHANT','ADMIN'));
  end if;
end
$$;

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
    id,email,full_name,role,phone,shop_name,shop_address,shop_phone,is_shop_open
  )
  values (
    new.id,
    new.email,
    new_full_name,
    new_role,
    nullif(coalesce(new.raw_user_meta_data->>'phone',new.phone,''),''),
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
    shop_name=coalesce(excluded.shop_name,public.profiles.shop_name),
    shop_address=coalesce(excluded.shop_address,public.profiles.shop_address),
    shop_phone=coalesce(excluded.shop_phone,public.profiles.shop_phone);
  return new;
end
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.products
  add column if not exists in_stock boolean default true,
  add column if not exists description text,
  add column if not exists origin text,
  add column if not exists weight_kg numeric,
  add column if not exists merchant_id_uuid uuid references auth.users(id);

alter table public.products alter column in_stock set default true;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema='public' and table_name='products'
      and column_name='merchant_id' and data_type='text'
  ) then
    alter table public.products add column if not exists merchant_slug text;
    update public.products set merchant_slug=merchant_id where merchant_slug is null;
  end if;
end
$$;

do $$
declare status_constraint text;
begin
  if to_regclass('public.orders') is not null then
    alter table public.orders
      add column if not exists customer_name text,
      add column if not exists packing_type text,
      add column if not exists destination_country text,
      add column if not exists cancellation_reason text;
  end if;

  select conname into status_constraint
  from pg_constraint
  where conrelid='public.orders'::regclass
    and contype='c'
    and pg_get_constraintdef(oid) ilike '%status%'
  limit 1;

  if status_constraint is not null then
    execute format('alter table public.orders drop constraint %I',status_constraint);
  end if;

  alter table public.orders drop constraint if exists orders_status_check;
  alter table public.orders
    add constraint orders_status_check
    check (status in ('pending','packaging','in_locker','completed','cancelled','picked_up'));
end
$$;

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.profiles enable row level security;

revoke update(role) on public.profiles from authenticated;
grant update(full_name,email,phone,shop_name,shop_address,shop_phone,is_shop_open,merchant_id)
  on public.profiles to authenticated;

drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update on public.profiles
  for update to authenticated
  using (id=auth.uid())
  with check (id=auth.uid());

drop policy if exists products_merchant_owner_read on public.products;
create policy products_merchant_owner_read on public.products
  for select to authenticated
  using (
    public.get_my_role()='MERCHANT'
    and merchant_id_uuid=auth.uid()
  );

drop policy if exists products_merchant_insert on public.products;
create policy products_merchant_insert on public.products
  for insert to authenticated
  with check (
    public.get_my_role() in ('MERCHANT','ADMIN')
    and (
      public.get_my_role()='ADMIN'
      or merchant_id_uuid=auth.uid()
    )
  );

drop policy if exists products_merchant_update on public.products;
create policy products_merchant_update on public.products
  for update to authenticated
  using (
    public.get_my_role()='ADMIN'
    or (
      public.get_my_role()='MERCHANT'
      and merchant_id_uuid=auth.uid()
    )
  )
  with check (
    public.get_my_role()='ADMIN'
    or (
      public.get_my_role()='MERCHANT'
      and merchant_id_uuid=auth.uid()
    )
  );

drop policy if exists products_owner_admin_delete on public.products;
create policy products_owner_admin_delete on public.products
  for delete to authenticated
  using (
    public.get_my_role()='ADMIN'
    or (
      public.get_my_role()='MERCHANT'
      and merchant_id_uuid=auth.uid()
    )
  );

drop policy if exists orders_merchant_admin_update on public.orders;
create policy orders_merchant_admin_update on public.orders
  for update to authenticated
  using (
    public.get_my_role()='ADMIN'
    or (
      public.get_my_role()='MERCHANT'
      and merchant_id=public.get_my_merchant_id()
    )
  )
  with check (
    public.get_my_role()='ADMIN'
    or (
      public.get_my_role()='MERCHANT'
      and merchant_id=public.get_my_merchant_id()
    )
  );

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname='supabase_realtime' and schemaname='public' and tablename='profiles'
  ) then
    alter publication supabase_realtime add table public.profiles;
  end if;
end
$$;
