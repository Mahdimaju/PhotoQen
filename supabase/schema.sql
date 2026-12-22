-- PhotoQen PostgreSQL / Supabase Schema (PRD Section 7)
-- Ready to apply via Supabase SQL Editor or `supabase db push`

create extension if not exists "pgcrypto";

create type studio_category as enum ('wisuda', 'nikahan');
create type gallery_status as enum ('proofing', 'editing', 'delivered');
create type schedule_status as enum ('booked', 'blocked');

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category studio_category not null,
  location text not null,
  event_date date not null,
  client_testimonial text not null default '',
  cover_image_url text not null,
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.project_photos (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  image_url text not null,
  blurhash text not null default '',
  mood_tags text[] not null default '{}',
  is_before_after boolean not null default false,
  raw_image_url text,
  sort_order integer not null default 0
);

create table if not exists public.client_galleries (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  category studio_category not null,
  access_code text not null unique,
  max_selection integer not null default 20 check (max_selection > 0),
  expires_at timestamptz not null,
  status gallery_status not null default 'proofing',
  created_at timestamptz not null default now()
);

create table if not exists public.client_photos (
  id uuid primary key default gen_random_uuid(),
  gallery_id uuid not null references public.client_galleries(id) on delete cascade,
  web_url text not null,
  original_url text not null,
  is_selected boolean not null default false,
  client_note text
);

create table if not exists public.booked_dates (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  category studio_category not null,
  status schedule_status not null default 'booked',
  notes text not null default ''
);

create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  category studio_category not null,
  name text not null,
  starting_price integer not null check (starting_price >= 0),
  features jsonb not null default '[]'::jsonb,
  addons jsonb not null default '[]'::jsonb
);

create index if not exists idx_projects_category on public.projects(category);
create index if not exists idx_project_photos_project_order on public.project_photos(project_id, sort_order);
create index if not exists idx_client_photos_gallery on public.client_photos(gallery_id);
create index if not exists idx_booked_dates_date on public.booked_dates(date);

alter table public.projects enable row level security;
alter table public.project_photos enable row level security;
alter table public.client_galleries enable row level security;
alter table public.client_photos enable row level security;
alter table public.booked_dates enable row level security;
alter table public.packages enable row level security;

create policy "Public read portfolio projects" on public.projects for select using (true);
create policy "Public read project photos" on public.project_photos for select using (true);
create policy "Public read availability dates" on public.booked_dates for select using (true);
create policy "Public read packages" on public.packages for select using (true);
-- Client galleries and admin mutations are mediated via server routes using service role + signed tokens.
