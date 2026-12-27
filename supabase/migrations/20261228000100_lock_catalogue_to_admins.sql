-- Lets only admins change products. Replaces every existing policy on the two
-- product tables, so review those first in Database > Policies.
-- Run after 20261228000000_admins_and_site_settings.sql.

do $$
declare
  existing record;
begin
  for existing in
    select policyname, tablename from pg_policies
    where schemaname = 'public' and tablename in ('printers', 'accessories')
  loop
    execute format(
      'drop policy %I on public.%I', existing.policyname, existing.tablename
    );
  end loop;
end $$;

alter table public.printers enable row level security;
alter table public.accessories enable row level security;

create policy "Visitors see visible printers"
  on public.printers for select
  using (is_active or (select public.is_admin()));
create policy "Admins manage printers"
  on public.printers for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Visitors see visible accessories"
  on public.accessories for select
  using (is_active or (select public.is_admin()));
create policy "Admins manage accessories"
  on public.accessories for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
