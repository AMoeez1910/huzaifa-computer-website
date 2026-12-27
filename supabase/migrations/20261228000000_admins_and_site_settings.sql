-- Adds the settings managed from the admin panel (offers and store details)
-- and an explicit list of admins. Safe to run more than once.

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
-- No policies: only is_admin() and the Supabase dashboard can read this table.

-- Accounts made before this file was written keep their access. Later ones must
-- be added by hand. Review the list afterwards and delete anyone you do not recognise:
--   select a.user_id, u.email, u.created_at
--   from public.admins a join auth.users u on u.id = a.user_id;
insert into public.admins (user_id)
select id from auth.users
where created_at < '2026-12-28'
  and not exists (select 1 from public.admins);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create table if not exists public.site_settings (
  key text primary key check (key in ('campaign', 'store')),
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;

drop policy if exists "Anyone can read settings" on public.site_settings;
create policy "Anyone can read settings"
  on public.site_settings for select
  using (true);

drop policy if exists "Admins can change settings" on public.site_settings;
create policy "Admins can change settings"
  on public.site_settings for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
