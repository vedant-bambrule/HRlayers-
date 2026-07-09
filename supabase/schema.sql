-- Run this once in your Supabase project's SQL Editor
-- (Dashboard → SQL Editor → New query → paste → Run)

create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  plan text not null check (plan in ('starter', 'professional')),
  billing_period text not null default 'monthly' check (billing_period in ('monthly', 'annually')),
  status text not null default 'pending' check (status in ('pending', 'active', 'past_due', 'cancelled')),
  stripe_customer_id text,
  stripe_subscription_id text unique,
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
$$ language plpgsql;

drop trigger if exists set_subscriptions_updated_at on public.subscriptions;
create trigger set_subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();
