create type public.app_role as enum ('passenger','merchant','admin');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role public.app_role not null default 'passenger',
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "read own profile" on public.profiles for select using (auth.uid() = id);
create policy "admin reads all profiles" on public.profiles for select using (
  exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')
);
create policy "admin updates roles" on public.profiles for update using (
  exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, role)
  values (
    new.id, new.email,
    case when (select count(*) from public.profiles) = 0 then 'admin' else 'passenger' end
  );
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Siết lại quyền trên bảng orders: ai cũng đặt được hàng (không cần đăng nhập),
-- nhưng chỉ merchant/admin mới xem và cập nhật trạng thái đơn.
drop policy if exists "public read" on public.orders;
drop policy if exists "public update" on public.orders;
create policy "merchant admin read orders" on public.orders for select using (
  exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('merchant','admin'))
);
create policy "merchant admin update orders" on public.orders for update using (
  exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('merchant','admin'))
);
