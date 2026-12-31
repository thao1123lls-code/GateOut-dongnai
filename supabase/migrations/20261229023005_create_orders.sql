create table public.orders (
  id text primary key,
  items jsonb not null default '[]',
  total integer not null default 0,
  co2 integer not null default 0,
  locker text not null default 'A1',
  status smallint not null default 0,
  hour smallint not null default 0,
  created_at timestamptz not null default now()
);
alter table public.orders enable row level security;
create policy "public read" on public.orders for select using (true);
create policy "public insert" on public.orders for insert with check (true);
create policy "public update" on public.orders for update using (true);
alter publication supabase_realtime add table public.orders;
