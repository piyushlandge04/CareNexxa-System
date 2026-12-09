-- CareNexxa Login & Sign Up Accounts Table (Supabase / PostgreSQL)
-- Run this SQL once in Supabase Dashboard -> SQL Editor (Project ID: zkhynmwnnomqectpcanm).

create extension if not exists pgcrypto;

create table if not exists public.clinic_accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  hospital_name text not null,
  phone text,
  verified boolean not null default false,
  subscription_status text not null default 'Unsubscribed',
  plan_id text not null default 'essential',
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_clinic_accounts_email_lower
  on public.clinic_accounts (lower(email));

alter table public.clinic_accounts
  add column if not exists last_login_at timestamptz;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_clinic_accounts_updated_at on public.clinic_accounts;
create trigger trg_clinic_accounts_updated_at
  before update on public.clinic_accounts
  for each row execute function public.set_updated_at();

-- Store Sign Up info (login email, bcrypt password hash, clinic name, phone, plan)
create or replace function public.register_clinic_account(
  p_email text,
  p_password text,
  p_hospital_name text,
  p_phone text default null,
  p_plan_id text default 'essential'
)
returns table (
  id uuid,
  email text,
  hospital_name text,
  phone text,
  verified boolean,
  subscription_status text,
  plan_id text
)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_hospital text := trim(coalesce(p_hospital_name, ''));
  v_plan text := coalesce(nullif(trim(coalesce(p_plan_id, '')), ''), 'essential');
begin
  if v_email = '' or length(coalesce(p_password, '')) < 8 or length(v_hospital) < 2 then
    raise exception 'Valid email, clinic name, and 8+ character password are required.';
  end if;

  if exists (select 1 from public.clinic_accounts a where lower(a.email) = v_email) then
    raise exception 'This email is already registered. Please log in.';
  end if;

  return query
  insert into public.clinic_accounts (
    email,
    password_hash,
    hospital_name,
    phone,
    verified,
    subscription_status,
    plan_id
  )
  values (
    v_email,
    crypt(p_password, gen_salt('bf')),
    v_hospital,
    nullif(trim(coalesce(p_phone, '')), ''),
    false,
    'Unsubscribed',
    v_plan
  )
  returning
    clinic_accounts.id,
    clinic_accounts.email,
    clinic_accounts.hospital_name,
    clinic_accounts.phone,
    clinic_accounts.verified,
    clinic_accounts.subscription_status,
    clinic_accounts.plan_id;
end;
$$;

-- Verify Login ID & password and record last_login_at
create or replace function public.verify_clinic_login(
  p_email text,
  p_password text
)
returns table (
  id uuid,
  email text,
  hospital_name text,
  phone text,
  verified boolean,
  subscription_status text,
  plan_id text
)
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  return query
  update public.clinic_accounts a
  set last_login_at = now()
  where lower(a.email) = lower(trim(coalesce(p_email, '')))
    and a.password_hash = crypt(coalesce(p_password, ''), a.password_hash)
  returning
    a.id,
    a.email,
    a.hospital_name,
    a.phone,
    a.verified,
    a.subscription_status,
    a.plan_id;
end;
$$;

-- Lock raw table access from anon/authenticated; only expose safe RPCs
alter table public.clinic_accounts enable row level security;
revoke all on table public.clinic_accounts from anon, authenticated;
revoke all on function public.register_clinic_account(text, text, text, text, text) from public;
revoke all on function public.verify_clinic_login(text, text) from public;
grant execute on function public.register_clinic_account(text, text, text, text, text) to anon, authenticated;
grant execute on function public.verify_clinic_login(text, text) to anon, authenticated;
