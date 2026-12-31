create extension if not exists pgcrypto;

create table if not exists public.merchants (
 id text primary key,
 name text not null,
 area text not null,
 description text,
 created_at timestamptz not null default now()
);

insert into public.merchants (id,name,area,description) values
 ('locan','Hộ dân Lộc An – Bình Sơn','Lộc An – Bình Sơn','Ẩm thực, văn hóa và hộ dân cộng đồng'),
 ('tantrieu','HTX Tân Triều','Tân Triều','Nông sản, trà bưởi và đặc sản bưởi'),
 ('bienhoa','HTX Gốm Biên Hòa','Biên Hòa','Gốm thủ công và làng nghề')
on conflict (id) do update set
 name=excluded.name,
 area=excluded.area,
 description=excluded.description;

create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 email text,
 full_name text,
 role text not null default 'PASSENGER',
 merchant_id text references public.merchants(id),
 created_at timestamptz not null default now(),
 constraint profiles_role_check check (role in ('PASSENGER','MERCHANT','ADMIN'))
);

alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists full_name text;
alter table public.profiles add column if not exists merchant_id text;

do $$
declare policy_name text; table_name text;
begin
 for table_name,policy_name in
  select tablename,policyname from pg_policies
  where schemaname='public' and tablename in ('profiles','orders')
 loop
  execute format('drop policy %I on public.%I',policy_name,table_name);
 end loop;
end
$$;

do $$
begin
 if exists (
  select 1 from information_schema.columns
  where table_schema='public' and table_name='profiles'
    and column_name='role' and data_type <> 'text'
 ) then
  alter table public.profiles alter column role drop default;
  alter table public.profiles alter column role type text using upper(role::text);
 end if;
end
$$;

alter table public.profiles alter column role set default 'PASSENGER';
do $$
begin
 if not exists (
  select 1 from pg_constraint
  where conrelid='public.profiles'::regclass and conname='profiles_role_check'
 ) then
  alter table public.profiles add constraint profiles_role_check
   check (role in ('PASSENGER','MERCHANT','ADMIN'));
 end if;
end
$$;
do $$
begin
 if not exists (
  select 1 from pg_constraint
  where conrelid='public.profiles'::regclass and conname='profiles_merchant_id_fkey'
 ) then
  alter table public.profiles add constraint profiles_merchant_id_fkey
   foreign key (merchant_id) references public.merchants(id);
 end if;
end
$$;

do $$
begin
 if to_regclass('public.orders') is not null
  and to_regclass('public.orders_legacy_demo') is null
  and exists (
   select 1 from information_schema.columns
   where table_schema='public' and table_name='orders'
     and column_name='id' and data_type='text'
  ) then
  alter table public.orders rename to orders_legacy_demo;
 end if;
end
$$;

do $$
declare policy_name text;
begin
 if to_regclass('public.orders_legacy_demo') is not null then
  for policy_name in
   select policyname from pg_policies
   where schemaname='public' and tablename='orders_legacy_demo'
  loop
   execute format('drop policy %I on public.orders_legacy_demo',policy_name);
  end loop;
  execute 'alter table public.orders_legacy_demo enable row level security';
  execute 'revoke all on public.orders_legacy_demo from public, anon, authenticated';
 end if;
end
$$;

do $$
begin
 if exists (
  select 1 from pg_publication_tables
  where pubname='supabase_realtime' and schemaname='public'
    and tablename='orders_legacy_demo'
 ) then
  alter publication supabase_realtime drop table public.orders_legacy_demo;
 end if;
end
$$;

create table if not exists public.products (
 id text primary key,
 merchant_id text not null references public.merchants(id),
 name text not null,
 category text not null,
 price_vnd integer not null check (price_vnd > 0),
 co2_saved_g integer not null default 0 check (co2_saved_g >= 0),
 liquid_ml integer,
 air_ready_approved boolean not null default false,
 customs_meta jsonb not null default '{}'::jsonb,
 qr_hash text,
 created_at timestamptz not null default now()
);

insert into public.products
 (id,merchant_id,name,category,price_vnd,co2_saved_g,liquid_ml,air_ready_approved,customs_meta,qr_hash)
values
 ('mut','tantrieu','Mứt vỏ bưởi','food-processed',85000,120,null,true,'{"demo":true,"declare":"Plant-derived processed food"}','demo-mut'),
 ('tra','tantrieu','Trà bưởi','food-dry',95000,100,null,true,'{"demo":true,"declare":"Dried agricultural product"}','demo-tra'),
 ('dieu','locan','Hạt điều rang củi','food-processed',160000,150,null,true,'{"demo":true,"declare":"Processed food"}','demo-dieu'),
 ('gom','bienhoa','Gốm mini Biên Hòa','craft',220000,200,null,true,'{"demo":true,"declare":"Craft item"}','demo-gom'),
 ('tinhdau','tantrieu','Tinh dầu bưởi 50ml','liquid',130000,80,50,true,'{"demo":true,"carryOn":true,"liquidMl":50}','demo-tinhdau'),
 ('tui','locan','Túi đan thủ công','craft',190000,180,null,true,'{"demo":true,"declare":"Craft item"}','demo-tui')
on conflict (id) do update set
 merchant_id=excluded.merchant_id,
 name=excluded.name,
 category=excluded.category,
 price_vnd=excluded.price_vnd,
 co2_saved_g=excluded.co2_saved_g,
 liquid_ml=excluded.liquid_ml,
 customs_meta=excluded.customs_meta,
 qr_hash=excluded.qr_hash;

create table if not exists public.orders (
 id uuid primary key default gen_random_uuid(),
 order_code text not null unique,
 user_id uuid references auth.users(id) on delete set null,
 flight_code text not null,
 merchant_id text not null references public.merchants(id),
 items jsonb not null default '[]'::jsonb check (jsonb_typeof(items)='array'),
 total_vnd integer not null check (total_vnd > 0),
 co2_saved_g integer not null default 0 check (co2_saved_g >= 0),
 locker_slot text not null,
 status text not null default 'pending' check (status in ('pending','in_locker','picked_up')),
 created_at timestamptz not null default now()
);

create index if not exists orders_user_created_at_idx
 on public.orders(user_id,created_at desc);
create index if not exists orders_merchant_created_at_idx
 on public.orders(merchant_id,created_at desc);

create table if not exists public.system_config (
 id integer primary key check (id=1),
 traffic_alpha numeric not null default 1.0,
 congestion_active boolean not null default false,
 alert_message text,
 updated_at timestamptz not null default now()
);

insert into public.system_config (id,traffic_alpha,congestion_active,alert_message)
values (1,1.0,false,null)
on conflict (id) do nothing;

do $$
declare policy_name text; table_name text;
begin
 for table_name,policy_name in
  select tablename,policyname from pg_policies
  where schemaname='public'
   and tablename in ('merchants','profiles','products','orders','system_config')
 loop
  execute format('drop policy %I on public.%I',policy_name,table_name);
 end loop;
end
$$;

create or replace function public.get_my_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
 select p.role from public.profiles p where p.id=auth.uid()
$$;

create or replace function public.get_my_merchant_id()
returns text
language sql
stable
security definer
set search_path = public
as $$
 select p.merchant_id from public.profiles p where p.id=auth.uid()
$$;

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
  when upper(coalesce(new.raw_user_meta_data->>'role',''))='MERCHANT' then 'MERCHANT'
  else 'PASSENGER'
 end;
 insert into public.profiles (id,email,full_name,role)
 values (
  new.id,
  new.email,
  nullif(coalesce(new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name'),''),
  new_role
 )
 on conflict (id) do nothing;
 return new;
end
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
 after insert on auth.users
 for each row execute function public.handle_new_user();

grant execute on function public.get_my_role() to anon,authenticated;
grant execute on function public.get_my_merchant_id() to anon,authenticated;

alter table public.merchants enable row level security;
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.system_config enable row level security;

revoke all on public.merchants,public.profiles,public.products,public.orders,public.system_config
 from public,anon,authenticated;

grant select on public.merchants to anon,authenticated;
grant select on public.profiles to authenticated;
grant select,update(air_ready_approved) on public.products to authenticated;
grant select on public.products to anon;
grant select,insert,delete on public.orders to authenticated;
grant update(status) on public.orders to authenticated;
grant select on public.system_config to anon,authenticated;
grant update(traffic_alpha,congestion_active,alert_message,updated_at)
 on public.system_config to authenticated;

drop policy if exists merchants_public_read on public.merchants;
create policy merchants_public_read on public.merchants
 for select to anon,authenticated using (true);

create policy profiles_self_read on public.profiles
 for select to authenticated using (id=auth.uid());
create policy profiles_admin_read on public.profiles
 for select to authenticated using (public.get_my_role()='ADMIN');

drop policy if exists products_approved_read on public.products;
create policy products_approved_read on public.products
 for select to anon,authenticated using (air_ready_approved=true);
create policy products_merchant_read on public.products
 for select to authenticated
 using (public.get_my_role()='MERCHANT' and merchant_id=public.get_my_merchant_id());
create policy products_admin_read on public.products
 for select to authenticated using (public.get_my_role()='ADMIN');
create policy products_admin_approval on public.products
 for update to authenticated
 using (public.get_my_role()='ADMIN')
 with check (public.get_my_role()='ADMIN');

drop policy if exists system_config_public_read on public.system_config;
create policy system_config_public_read on public.system_config
 for select to anon,authenticated using (true);
create policy system_config_admin_update on public.system_config
 for update to authenticated
 using (public.get_my_role()='ADMIN')
 with check (public.get_my_role()='ADMIN');

create policy orders_passenger_read_own on public.orders
 for select to authenticated
 using (user_id=auth.uid() and public.get_my_role()='PASSENGER');
create policy orders_merchant_read_own on public.orders
 for select to authenticated
 using (public.get_my_role()='MERCHANT' and merchant_id=public.get_my_merchant_id());
create policy orders_admin_read_all on public.orders
 for select to authenticated using (public.get_my_role()='ADMIN');
create policy orders_passenger_insert_own on public.orders
 for insert to authenticated
 with check (
  auth.uid()=user_id
  and public.get_my_role()='PASSENGER'
  and total_vnd>0
  and status='pending'
  and jsonb_typeof(items)='array'
 );
create policy orders_merchant_update_status on public.orders
 for update to authenticated
 using (public.get_my_role()='MERCHANT' and merchant_id=public.get_my_merchant_id())
 with check (public.get_my_role()='MERCHANT' and merchant_id=public.get_my_merchant_id());
create policy orders_admin_delete on public.orders
 for delete to authenticated using (public.get_my_role()='ADMIN');

drop function if exists public.get_passenger_orders(text);

do $$
begin
 if not exists (select 1 from pg_publication where pubname='supabase_realtime') then
  create publication supabase_realtime;
 end if;
 if not exists (
  select 1 from pg_publication_tables
  where pubname='supabase_realtime' and schemaname='public' and tablename='orders'
 ) then
  alter publication supabase_realtime add table public.orders;
 end if;
 if not exists (
  select 1 from pg_publication_tables
  where pubname='supabase_realtime' and schemaname='public' and tablename='products'
 ) then
  alter publication supabase_realtime add table public.products;
 end if;
 if not exists (
  select 1 from pg_publication_tables
  where pubname='supabase_realtime' and schemaname='public' and tablename='system_config'
 ) then
  alter publication supabase_realtime add table public.system_config;
 end if;
end
$$;