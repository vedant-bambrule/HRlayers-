-- Run this once in your Supabase project's SQL Editor
-- (Dashboard → SQL Editor → New query → paste → Run)

create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  plan text not null check (plan in ('free', 'starter', 'professional')),
  billing_period text not null default 'monthly' check (billing_period in ('monthly', 'annually')),
  status text not null default 'pending' check (status in ('pending', 'active', 'past_due', 'cancelled')),
  paypal_subscription_id text unique,
  current_period_end timestamptz,
  scans_used int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;

-- Logged-in users can read only their own subscription row.
drop policy if exists "Users read own subscription" on public.subscriptions;
create policy "Users read own subscription"
  on public.subscriptions for select
  using (auth.uid() = user_id);

-- No insert/update/delete policy is defined for regular users on purpose.
-- Only the service role key (used exclusively by the server-side API
-- functions in /api, which bypass RLS) is allowed to write to this
-- table. This is what stops someone from giving themselves a free
-- subscription by calling the Supabase client directly.

-- Auto-update the updated_at column on every change.
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql set search_path = public;

drop trigger if exists set_subscriptions_updated_at on public.subscriptions;
create trigger set_subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- Every new signup gets a free-tier subscription row automatically, so
-- they can use their free scans without ever touching PayPal checkout.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.subscriptions (user_id, email, plan, billing_period, status)
  values (new.id, new.email, 'free', 'monthly', 'active')
  on conflict (user_id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Rate-limits anonymous (pre-signup) scans by IP address. Only the
-- service role can read/write this — no RLS policies are defined, so
-- anon/authenticated roles have zero direct access.
create table if not exists public.anon_scan_usage (
  ip_address text primary key,
  scans_used int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.anon_scan_usage enable row level security;

drop trigger if exists set_anon_scan_usage_updated_at on public.anon_scan_usage;
create trigger set_anon_scan_usage_updated_at
  before update on public.anon_scan_usage
  for each row execute function public.set_updated_at();
