-- AeroPulse Đồng Nai: Supabase schema, seed, Realtime and RLS
-- Demo Auth accounts:
-- Create merchant@aeropulse.vn and admin@aeropulse.vn in Authentication > Users,
-- then insert their profile rows below using the returned auth.users.id.
-- Example:
-- insert into public.profiles (id,email,full_name,role,merchant_id)
-- values ('<merchant uuid>','merchant@aeropulse.vn','Hộ dân Lộc An – Bình Sơn','MERCHANT','locan')
-- on conflict (id) do update set role=excluded.role, merchant_id=excluded.merchant_id;

create extension if not exists pgcrypto;

create table if not exists public.merchants (
 id text primary key,
 name text not null,
 area text not null,
 description text,
 created_at timestamptz not null default now()
);

create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 email text,
 full_name text,
 role text not null default 'PASSENGER' check (role in ('PASSENGER','MERCHANT','ADMIN')),
 merchant_id text references public.merchants(id),
 created_at timestamptz not null default now()
);

create table if not exists public.products (
 id text primary key,
 merchant_id text references public.merchants(id),
 name text not null,
 category text not null,
 price_vnd integer not null check (price_vnd > 0),
 co2_saved_g integer not null default 0,
 liquid_ml numeric,
 air_ready_approved boolean not null default false,
 customs_meta jsonb not null default '{}'::jsonb,
 qr_hash text,
 created_at timestamptz not null default now()
);

create table if not exists public.orders (
 id uuid primary key default gen_random_uuid(),
 order_code text unique not null,
 passenger_session_id text not null,
 flight_code text,
 merchant_id text references public.merchants(id),
 items jsonb not null default '[]'::jsonb,
 total_vnd integer not null,
 co2_saved_g integer not null default 0,
 locker_slot text,
 status text not null default 'pending' check (status in ('pending','in_locker','picked_up')),
 created_at timestamptz not null default now(),
 constraint orders_valid_passenger_order check (total_vnd > 0 and passenger_session_id <> '')
);

create table if not exists public.system_config (
 id integer primary key check (id = 1),
 traffic_alpha numeric not null default 1.0,
 congestion_active boolean not null default false,
 alert_message text,
 updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists role text;
alter table public.profiles alter column role set default 'PASSENGER';
do $$ begin
 alter table public.profiles add constraint profiles_role_check check (role in ('PASSENGER','MERCHANT','ADMIN'));
exception when duplicate_object then null;
end $$;
alter table public.profiles add column if not exists merchant_id text references public.merchants(id);

do $$ begin
 alter table public.orders add constraint orders_valid_items check (jsonb_typeof(items)='array');
exception when duplicate_object then null;
end $$;

insert into public.merchants (id,name,area,description) values
 ('locan','Hộ dân Lộc An – Bình Sơn','Lộc An – Bình Sơn','Ẩm thực, văn hóa và hộ dân cộng đồng'),
 ('tantrieu','HTX Tân Triều','Tân Triều','Nông sản, trà bưởi và đặc sản bưởi'),
 ('bienhoa','HTX Gốm Biên Hòa','Biên Hòa','Gốm thủ công và làng nghề')
on conflict (id) do update set name=excluded.name, area=excluded.area, description=excluded.description;

insert into public.products (id,merchant_id,name,category,price_vnd,co2_saved_g,liquid_ml,air_ready_approved,customs_meta,qr_hash) values
 ('mut','tantrieu','Mứt vỏ bưởi','food-processed',85000,120,null,true,'{"demo":true,"declare":"Plant-derived food"}','0xmut'),
 ('tra','tantrieu','Trà bưởi','food-dry',95000,100,null,true,'{"demo":true,"declare":"Dried agricultural product"}','0xtra'),
 ('dieu','locan','Hạt điều rang củi','food-processed',160000,150,null,true,'{"demo":true,"declare":"Processed food"}','0xdieu'),
 ('gom','bienhoa','Gốm mini Biên Hòa','craft',220000,200,null,true,'{"demo":true,"declare":"No declaration usually required"}','0xgom'),
 ('tinhdau','tantrieu','Tinh dầu bưởi 50ml','liquid',130000,80,50,true,'{"demo":true,"carryOn":true,"liquidMl":50}','0xtinhdau'),
 ('tui','locan','Túi đan thủ công','craft',190000,180,null,true,'{"demo":true,"declare":"No declaration usually required"}','0xtui')
on conflict (id) do update set merchant_id=excluded.merchant_id,name=excluded.name,category=excluded.category,price_vnd=excluded.price_vnd,co2_saved_g=excluded.co2_saved_g,liquid_ml=excluded.liquid_ml,air_ready_approved=excluded.air_ready_approved,customs_meta=excluded.customs_meta,qr_hash=excluded.qr_hash;

insert into public.system_config (id,traffic_alpha,congestion_active,alert_message)
values (1,1.0,false,null)
on conflict (id) do nothing;

alter table public.merchants enable row level security;
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.system_config enable row level security;

create or replace function public.get_my_role()
returns text
language sql
stable
security definer
set search_path = public
as $$ select p.role from public.profiles p where p.id=auth.uid() $$;

create or replace function public.get_my_merchant_id()
returns text
language sql
stable
security definer
set search_path = public
as $$ select p.merchant_id from public.profiles p where p.id=auth.uid() $$;

drop policy if exists merchants_public_read on public.merchants;
create policy merchants_public_read on public.merchants for select using (true);

drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles for select using (auth.uid()=id);

drop policy if exists products_public_approved_read on public.products;
create policy products_public_approved_read on public.products for select to anon,authenticated using (air_ready_approved=true);
drop policy if exists products_merchant_read on public.products;
create policy products_merchant_read on public.products for select to authenticated using (public.get_my_role()='MERCHANT' and merchant_id=public.get_my_merchant_id());
drop policy if exists products_admin_all on public.products;
create policy products_admin_all on public.products for all to authenticated using (public.get_my_role()='ADMIN') with check (public.get_my_role()='ADMIN');

drop policy if exists system_config_public_read on public.system_config;
create policy system_config_public_read on public.system_config for select using (true);
drop policy if exists system_config_admin_update on public.system_config;
create policy system_config_admin_update on public.system_config for update to authenticated using (public.get_my_role()='ADMIN') with check (public.get_my_role()='ADMIN');

drop policy if exists orders_anon_insert on public.orders;
create policy orders_anon_insert on public.orders for insert to anon,authenticated
 with check (total_vnd>0 and status='pending' and passenger_session_id is not null and passenger_session_id <> '');

drop policy if exists orders_passenger_read on public.orders;
create policy orders_passenger_read on public.orders for select to anon,authenticated
 using (passenger_session_id=current_setting('request.headers',true)::json->>'x-aeropulse-session');

drop policy if exists orders_merchant_select on public.orders;
create policy orders_merchant_select on public.orders for select to authenticated
 using (public.get_my_role()='MERCHANT' and merchant_id=public.get_my_merchant_id());
drop policy if exists orders_merchant_update on public.orders;
create policy orders_merchant_update on public.orders for update to authenticated
 using (public.get_my_role()='MERCHANT' and merchant_id=public.get_my_merchant_id())
 with check (public.get_my_role()='MERCHANT' and merchant_id=public.get_my_merchant_id());
drop policy if exists orders_admin_select on public.orders;
create policy orders_admin_select on public.orders for select to authenticated using (public.get_my_role()='ADMIN');
drop policy if exists orders_admin_delete on public.orders;
create policy orders_admin_delete on public.orders for delete to authenticated using (public.get_my_role()='ADMIN');

revoke update on public.orders from authenticated, anon;
grant update(status) on public.orders to authenticated;

create or replace function public.get_passenger_orders(session_id text)
returns setof public.orders
language sql
stable
security definer
set search_path = public
as $$ select * from public.orders where passenger_session_id=session_id $$;
grant execute on function public.get_passenger_orders(text) to anon,authenticated;

do $$ begin
 alter publication supabase_realtime add table public.orders;
exception when duplicate_object then null;
end $$;
do $$ begin
 alter publication supabase_realtime add table public.products;
exception when duplicate_object then null;
end $$;
do $$ begin
 alter publication supabase_realtime add table public.system_config;
exception when duplicate_object then null;
end $$;
