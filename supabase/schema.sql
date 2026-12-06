-- Normalized Supabase Schema for 60-Day Job Switch Tracker
-- Run this in your new Supabase project's SQL Editor.

create extension if not exists pgcrypto;

-- Auto-update updated_at timestamp
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. User tracker profile (plan start date, targets & custom plan config)
create table if not exists public.tracker_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan_start_date date not null default current_date,
  dsa_total integer not null default 0 check (dsa_total >= 0),
  mock_total integer not null default 0 check (mock_total >= 0),
  plan_config jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tracker_profiles
  add column if not exists plan_config jsonb;

drop trigger if exists trg_tracker_profiles_updated_at on public.tracker_profiles;
create trigger trg_tracker_profiles_updated_at
before update on public.tracker_profiles
for each row execute function public.set_updated_at();

-- 2. Daily execution logs (one row per user per date)
create table if not exists public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  energy_mode text not null default 'normal' check (energy_mode in ('minimum', 'normal', 'high')),
  completed_tasks integer[] not null default '{}',
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, log_date)
);

drop trigger if exists trg_daily_logs_updated_at on public.daily_logs;
create trigger trg_daily_logs_updated_at
before update on public.daily_logs
for each row execute function public.set_updated_at();

-- 3. Weekly reviews (one row per user per week 1..9)
create table if not exists public.weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  week_number integer not null check (week_number between 1 and 9),
  dsa_count integer not null default 0 check (dsa_count >= 0),
  apps_count integer not null default 0 check (apps_count >= 0),
  mocks_count integer not null default 0 check (mocks_count >= 0),
  sprint_count integer not null default 0 check (sprint_count >= 0),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, week_number)
);

drop trigger if exists trg_weekly_reviews_updated_at on public.weekly_reviews;
create trigger trg_weekly_reviews_updated_at
before update on public.weekly_reviews
for each row execute function public.set_updated_at();

-- 4. Job applications pipeline
create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company text not null,
  role text not null,
  status text not null default 'applied' check (
    status in ('applied', 'recruiter_call', 'technical_round', 'final_round', 'offer', 'rejected')
  ),
  applied_date date not null default current_date,
  job_url text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_job_applications_updated_at on public.job_applications;
create trigger trg_job_applications_updated_at
before update on public.job_applications
for each row execute function public.set_updated_at();

-- 5. Quick daily application batches (role + platform + count)
create table if not exists public.quick_application_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  applied_date date not null default current_date,
  role text not null,
  platform text not null,
  count integer not null default 1 check (count >= 1),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_quick_application_logs_updated_at on public.quick_application_logs;
create trigger trg_quick_application_logs_updated_at
before update on public.quick_application_logs
for each row execute function public.set_updated_at();

-- Enable Row Level Security (RLS)
alter table public.tracker_profiles enable row level security;
alter table public.daily_logs enable row level security;
alter table public.weekly_reviews enable row level security;
alter table public.job_applications enable row level security;
alter table public.quick_application_logs enable row level security;

-- RLS Policies: users can only access their own rows
drop policy if exists "Users manage own tracker profile" on public.tracker_profiles;
create policy "Users manage own tracker profile"
on public.tracker_profiles
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users manage own daily logs" on public.daily_logs;
create policy "Users manage own daily logs"
on public.daily_logs
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users manage own weekly reviews" on public.weekly_reviews;
create policy "Users manage own weekly reviews"
on public.weekly_reviews
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users manage own job applications" on public.job_applications;
create policy "Users manage own job applications"
on public.job_applications
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users manage own quick application logs" on public.quick_application_logs;
create policy "Users manage own quick application logs"
on public.quick_application_logs
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
