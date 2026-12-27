-- Records when a product last changed, so the sitemap can tell Google which
-- pages to look at again.

alter table public.printers add column if not exists updated_at timestamptz;
alter table public.accessories add column if not exists updated_at timestamptz;

update public.printers set updated_at = created_at where updated_at is null;
update public.accessories set updated_at = created_at where updated_at is null;

alter table public.printers
  alter column updated_at set default now(),
  alter column updated_at set not null;
alter table public.accessories
  alter column updated_at set default now(),
  alter column updated_at set not null;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace trigger printers_set_updated_at
  before update on public.printers
  for each row execute function public.set_updated_at();
create or replace trigger accessories_set_updated_at
  before update on public.accessories
  for each row execute function public.set_updated_at();
