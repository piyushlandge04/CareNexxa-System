-- CareNexxa Authenticated Clinic Profiles & Strict RLS Policies
-- Linked to Supabase Auth (auth.users)

create table if not exists public.clinic_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  hospital_name text not null default 'CareNexxa Clinic',
  phone text,
  plan_id text not null default 'trial',
  subscription_status text not null default 'Active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

revoke all on table public.clinic_profiles from anon;
grant select, insert, update on table public.clinic_profiles to authenticated;

alter table public.clinic_profiles enable row level security;

drop policy if exists "Users can view own clinic profile" on public.clinic_profiles;
create policy "Users can view own clinic profile"
  on public.clinic_profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can insert own clinic profile" on public.clinic_profiles;
create policy "Users can insert own clinic profile"
  on public.clinic_profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update own clinic profile" on public.clinic_profiles;
create policy "Users can update own clinic profile"
  on public.clinic_profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create or replace function public.handle_new_clinic_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.clinic_profiles (id, email, hospital_name, phone, plan_id)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(nullif(trim(new.raw_user_meta_data->>'hospital_name'), ''), 'CareNexxa Clinic'),
    nullif(trim(coalesce(new.raw_user_meta_data->>'phone', '')), ''),
    coalesce(nullif(trim(new.raw_user_meta_data->>'plan_id'), ''), 'trial')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_clinic_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_clinic_user();

drop trigger if exists trg_clinic_profiles_updated_at on public.clinic_profiles;
create trigger trg_clinic_profiles_updated_at
  before update on public.clinic_profiles
  for each row execute function public.set_updated_at();
