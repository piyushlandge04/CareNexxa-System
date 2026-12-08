-- CareNexxa Multi-Tenant Clinic Schema & Row-Level Security (RLS)
-- Run this once in your Supabase Dashboard -> SQL Editor (Project ID: zkhynmwnnomqectpcanm).

create extension if not exists pgcrypto;

-- 0. Clinic Accounts (Credential & Account Directory; password stored as bcrypt hash)
create table if not exists public.clinic_accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  hospital_name text not null,
  phone text,
  verified boolean not null default false,
  subscription_status text not null default 'Unsubscribed',
  plan_id text not null default 'essential',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 1. Clinics / Tenants table
create table if not exists public.clinics (
  id text primary key,
  owner_user_id uuid references auth.users(id) on delete set null,
  clinic_name text not null,
  owner_name text,
  email text not null,
  phone text,
  address text,
  reg_no text,
  logo_url text,
  plan_id text not null default 'essential',
  subscription_status text not null default 'Unsubscribed',
  subscription_start_date date,
  subscription_renewal_date date,
  verified boolean not null default false,
  setup_complete boolean not null default false,
  state_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Clinic Memberships (Multi-hospital workspace isolation & RBAC)
create table if not exists public.clinic_memberships (
  id uuid primary key default gen_random_uuid(),
  clinic_id text not null references public.clinics(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('OWNER_DOCTOR', 'DOCTOR', 'FRONT_DESK', 'SUPER_ADMIN')),
  created_at timestamptz not null default now(),
  unique (clinic_id, user_id)
);

-- 3. Patients Registry
create table if not exists public.patients (
  clinic_id text not null references public.clinics(id) on delete cascade,
  id text not null,
  name text not null,
  age integer,
  gender text,
  mobile text,
  allergies text,
  registered_at date,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (clinic_id, id)
);

-- 4. Doctor Visits / OPD Queue
create table if not exists public.visits (
  clinic_id text not null references public.clinics(id) on delete cascade,
  id text not null,
  token_no text,
  patient_id text not null,
  doctor_id text not null,
  visit_date date,
  start_time text,
  end_time text,
  status text not null default 'WAITING',
  complaints text,
  vitals jsonb not null default '{}'::jsonb,
  diagnosis text,
  treatment_plan text,
  created_at timestamptz not null default now(),
  primary key (clinic_id, id)
);

-- 5. INR Invoices (Single invoice per visit)
create table if not exists public.invoices (
  clinic_id text not null references public.clinics(id) on delete cascade,
  id text not null,
  visit_id text,
  patient_id text not null,
  doctor_id text,
  invoice_date date,
  items jsonb not null default '[]'::jsonb,
  discount_paise bigint not null default 0,
  tax_paise bigint not null default 0,
  total_paise bigint not null default 0,
  paid_paise bigint not null default 0,
  payment_status text not null default 'Unpaid',
  lifecycle text not null default 'Issued',
  issued_by text,
  issued_at timestamptz not null default now(),
  primary key (clinic_id, id)
);

create unique index if not exists idx_invoices_unique_visit
  on public.invoices (clinic_id, visit_id)
  where visit_id is not null;

-- 6. INR Payments Ledger
create table if not exists public.payments (
  clinic_id text not null references public.clinics(id) on delete cascade,
  id text not null,
  invoice_id text not null,
  amount_paise bigint not null default 0,
  method text,
  payment_date date,
  recorded_by text,
  recorded_at timestamptz not null default now(),
  primary key (clinic_id, id)
);

-- 7. Audit Trail
create table if not exists public.audit_logs (
  clinic_id text not null references public.clinics(id) on delete cascade,
  id text not null,
  actor text not null,
  action text not null,
  detail text,
  logged_at timestamptz not null default now(),
  primary key (clinic_id, id)
);

-- Updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_clinics_updated_at on public.clinics;
create trigger trg_clinics_updated_at
  before update on public.clinics
  for each row execute function public.set_updated_at();

drop trigger if exists trg_clinic_accounts_updated_at on public.clinic_accounts;
create trigger trg_clinic_accounts_updated_at
  before update on public.clinic_accounts
  for each row execute function public.set_updated_at();

-- Secure credential RPCs (bcrypt hashing via pgcrypto; password_hash never exposed)
create or replace function public.register_clinic_account(
  p_email text,
  p_password text,
  p_hospital_name text,
  p_phone text default null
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
begin
  if v_email = '' or length(coalesce(p_password, '')) < 6 or length(v_hospital) < 2 then
    raise exception 'Valid email, hospital name, and 6+ character password are required.';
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
    'essential'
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
language sql
stable
security definer
set search_path = public, extensions
as $$
  select
    a.id,
    a.email,
    a.hospital_name,
    a.phone,
    a.verified,
    a.subscription_status,
    a.plan_id
  from public.clinic_accounts a
  where lower(a.email) = lower(trim(coalesce(p_email, '')))
    and a.password_hash = crypt(coalesce(p_password, ''), a.password_hash)
  limit 1;
$$;

create or replace function public.mark_clinic_account_verified(p_email text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  update public.clinic_accounts
  set verified = true
  where lower(email) = lower(trim(coalesce(p_email, '')));
  return found;
end;
$$;

create or replace function public.update_clinic_account_password(
  p_email text,
  p_current_password text,
  p_new_password text
)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if length(coalesce(p_new_password, '')) < 6 then
    raise exception 'New password must be at least 6 characters.';
  end if;

  update public.clinic_accounts
  set password_hash = crypt(p_new_password, gen_salt('bf'))
  where lower(email) = lower(trim(coalesce(p_email, '')))
    and password_hash = crypt(coalesce(p_current_password, ''), password_hash);

  return found;
end;
$$;

-- Seed default account (password hashed via bcrypt)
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
  'piyushlandge@gmail.com',
  crypt('PiyushAdmin@2026!', gen_salt('bf')),
  'CareNexxa Demo Clinic',
  '9876543210',
  true,
  'Unsubscribed',
  'essential'
)
on conflict (email) do nothing;

-- Auto-create OWNER_DOCTOR membership on clinic insert
create or replace function public.ensure_owner_membership()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.owner_user_id is not null then
    insert into public.clinic_memberships (clinic_id, user_id, role)
    values (new.id, new.owner_user_id, 'OWNER_DOCTOR')
    on conflict (clinic_id, user_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_clinics_owner_membership on public.clinics;
create trigger trg_clinics_owner_membership
  after insert on public.clinics
  for each row execute function public.ensure_owner_membership();

-- Membership helper for RLS
create or replace function public.is_clinic_member(target_clinic_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.clinics c
    where c.id = target_clinic_id
      and c.owner_user_id = auth.uid()
  )
  or exists (
    select 1
    from public.clinic_memberships m
    where m.clinic_id = target_clinic_id
      and m.user_id = auth.uid()
  );
$$;

-- Enable Row-Level Security
alter table public.clinic_accounts enable row level security;
alter table public.clinics enable row level security;
alter table public.clinic_memberships enable row level security;
alter table public.patients enable row level security;
alter table public.visits enable row level security;
alter table public.invoices enable row level security;
alter table public.payments enable row level security;
alter table public.audit_logs enable row level security;

revoke all on table public.clinic_accounts from anon, authenticated;
grant execute on function public.register_clinic_account(text, text, text, text) to anon, authenticated;
grant execute on function public.verify_clinic_login(text, text) to anon, authenticated;
grant execute on function public.mark_clinic_account_verified(text) to anon, authenticated;
grant execute on function public.update_clinic_account_password(text, text, text) to anon, authenticated;

-- RLS Policies: clinics
drop policy if exists "clinics_select_member" on public.clinics;
create policy "clinics_select_member"
  on public.clinics for select
  using (public.is_clinic_member(id));

drop policy if exists "clinics_insert_owner" on public.clinics;
create policy "clinics_insert_owner"
  on public.clinics for insert
  with check (auth.uid() is not null and owner_user_id = auth.uid());

drop policy if exists "clinics_update_member" on public.clinics;
create policy "clinics_update_member"
  on public.clinics for update
  using (public.is_clinic_member(id))
  with check (public.is_clinic_member(id));

-- RLS Policies: clinic_memberships
drop policy if exists "memberships_select_self" on public.clinic_memberships;
create policy "memberships_select_self"
  on public.clinic_memberships for select
  using (user_id = auth.uid() or public.is_clinic_member(clinic_id));

drop policy if exists "memberships_manage_owner" on public.clinic_memberships;
create policy "memberships_manage_owner"
  on public.clinic_memberships for all
  using (
    exists (
      select 1 from public.clinics c
      where c.id = clinic_id and c.owner_user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.clinics c
      where c.id = clinic_id and c.owner_user_id = auth.uid()
    )
  );

-- RLS Policies: clinic operational tables
drop policy if exists "patients_member_all" on public.patients;
create policy "patients_member_all"
  on public.patients for all
  using (public.is_clinic_member(clinic_id))
  with check (public.is_clinic_member(clinic_id));

drop policy if exists "visits_member_all" on public.visits;
create policy "visits_member_all"
  on public.visits for all
  using (public.is_clinic_member(clinic_id))
  with check (public.is_clinic_member(clinic_id));

drop policy if exists "invoices_member_all" on public.invoices;
create policy "invoices_member_all"
  on public.invoices for all
  using (public.is_clinic_member(clinic_id))
  with check (public.is_clinic_member(clinic_id));

drop policy if exists "payments_member_all" on public.payments;
create policy "payments_member_all"
  on public.payments for all
  using (public.is_clinic_member(clinic_id))
  with check (public.is_clinic_member(clinic_id));

drop policy if exists "audit_logs_member_all" on public.audit_logs;
create policy "audit_logs_member_all"
  on public.audit_logs for all
  using (public.is_clinic_member(clinic_id))
  with check (public.is_clinic_member(clinic_id));
