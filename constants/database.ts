export const TABLES = `
  create table if not exists products (
    kind text not null,
    id text not null,
    created_at text not null,
    updated_at text not null,
    data text not null,
    primary key (kind, id)
  ) strict;
  create table if not exists settings (
    key text primary key,
    value text not null
  ) strict;
`;
