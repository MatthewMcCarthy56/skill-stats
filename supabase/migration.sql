-- Run this once in the Supabase SQL editor for this project.

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  created_at timestamptz not null default now()
);
alter table profiles enable row level security;
create policy "own profile" on profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create table skill_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  domains jsonb not null,
  updated_at timestamptz not null default now()
);
alter table skill_data enable row level security;
create policy "own skill data" on skill_data
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
