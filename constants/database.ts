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
  create table if not exists sessions (
    token_hash text primary key,
    password_hash text not null,
    expires_at integer not null
  ) strict;
  create table if not exists sign_in_tries (
    address text not null,
    expires_at integer not null
  ) strict;
`;
