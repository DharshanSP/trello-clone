-- =============================================================================
-- Trello Clone — initial schema
-- Run this in the Supabase SQL Editor (or `supabase db push` with the CLI).
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- Shared helper: keep updated_at fresh on row updates.
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- profiles (1:1 with auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by owner"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Profiles are insertable by owner"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Profiles are updatable by owner"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Create a profile row whenever a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'display_name', ''),
      split_part(coalesce(new.email, ''), '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- boards
-- -----------------------------------------------------------------------------
create table if not exists public.boards (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists boards_owner_id_idx on public.boards (owner_id);

alter table public.boards enable row level security;

create policy "Owners can view their boards"
  on public.boards for select
  using (auth.uid() = owner_id);

create policy "Owners can create boards"
  on public.boards for insert
  with check (auth.uid() = owner_id);

create policy "Owners can update their boards"
  on public.boards for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Owners can delete their boards"
  on public.boards for delete
  using (auth.uid() = owner_id);

drop trigger if exists set_boards_updated_at on public.boards;
create trigger set_boards_updated_at
  before update on public.boards
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- lists (columns inside a board)
-- -----------------------------------------------------------------------------
create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 60),
  position double precision not null default 1000,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists lists_board_id_position_idx
  on public.lists (board_id, position);

alter table public.lists enable row level security;

create policy "Board owners can view lists"
  on public.lists for select
  using (
    exists (
      select 1 from public.boards b
      where b.id = board_id and b.owner_id = auth.uid()
    )
  );

create policy "Board owners can create lists"
  on public.lists for insert
  with check (
    exists (
      select 1 from public.boards b
      where b.id = board_id and b.owner_id = auth.uid()
    )
  );

create policy "Board owners can update lists"
  on public.lists for update
  using (
    exists (
      select 1 from public.boards b
      where b.id = board_id and b.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.boards b
      where b.id = board_id and b.owner_id = auth.uid()
    )
  );

create policy "Board owners can delete lists"
  on public.lists for delete
  using (
    exists (
      select 1 from public.boards b
      where b.id = board_id and b.owner_id = auth.uid()
    )
  );

drop trigger if exists set_lists_updated_at on public.lists;
create trigger set_lists_updated_at
  before update on public.lists
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- cards (tasks inside a list)
-- -----------------------------------------------------------------------------
create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 140),
  description text check (
    description is null or char_length(description) <= 2000
  ),
  position double precision not null default 1000,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cards_list_id_position_idx
  on public.cards (list_id, position);

alter table public.cards enable row level security;

create policy "Board owners can view cards"
  on public.cards for select
  using (
    exists (
      select 1
      from public.lists l
      join public.boards b on b.id = l.board_id
      where l.id = list_id and b.owner_id = auth.uid()
    )
  );

create policy "Board owners can create cards"
  on public.cards for insert
  with check (
    exists (
      select 1
      from public.lists l
      join public.boards b on b.id = l.board_id
      where l.id = list_id and b.owner_id = auth.uid()
    )
  );

create policy "Board owners can update cards"
  on public.cards for update
  using (
    exists (
      select 1
      from public.lists l
      join public.boards b on b.id = l.board_id
      where l.id = list_id and b.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.lists l
      join public.boards b on b.id = l.board_id
      where l.id = list_id and b.owner_id = auth.uid()
    )
  );

create policy "Board owners can delete cards"
  on public.cards for delete
  using (
    exists (
      select 1
      from public.lists l
      join public.boards b on b.id = l.board_id
      where l.id = list_id and b.owner_id = auth.uid()
    )
  );

drop trigger if exists set_cards_updated_at on public.cards;
create trigger set_cards_updated_at
  before update on public.cards
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Grants (Supabase's anon/authenticated roles; RLS still applies)
-- -----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select, insert, update, delete
  on public.profiles, public.boards, public.lists, public.cards
  to authenticated;
