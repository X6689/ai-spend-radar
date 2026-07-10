create extension if not exists pgcrypto;

create table if not exists public.ai_spend_radar_submissions (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  "monthlyTotal" numeric not null check ("monthlyTotal" >= 0),
  "annualTotal" numeric not null check ("annualTotal" >= 0),
  "potentialSavings" numeric not null check ("potentialSavings" >= 0),
  "overlapSummary" text not null default '',
  "cutListSummary" text not null default '',
  notes text not null default '',
  "createdAt" timestamptz not null,
  name text,
  role text,
  "subscriptionCount" text,
  "useCase" text,
  problem text,
  result text,
  "toolList" text,
  "permissionToContact" boolean not null default false,
  received_at timestamptz not null default now()
);

alter table public.ai_spend_radar_submissions enable row level security;

revoke all on table public.ai_spend_radar_submissions from anon, authenticated;
grant insert on table public.ai_spend_radar_submissions to anon, authenticated;

drop policy if exists "validation submissions are insert only" on public.ai_spend_radar_submissions;
create policy "validation submissions are insert only"
on public.ai_spend_radar_submissions
for insert
to anon, authenticated
with check (
  length(email) <= 320
  and length(notes) <= 20000
  and length("overlapSummary") <= 10000
  and length("cutListSummary") <= 20000
);
