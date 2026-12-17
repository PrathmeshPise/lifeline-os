-- LifeLine OS — Complete Supabase / PostgreSQL Schema
-- Run this entire script in Supabase -> SQL Editor -> New Query -> Run.

create table if not exists public.hospitals (
  id text primary key,
  name text not null,
  location text not null,
  lat double precision not null,
  lng double precision not null,
  available_beds integer not null default 0,
  total_beds integer not null default 0,
  icu_available integer not null default 0,
  icu_total integer not null default 0,
  facilities text[] not null default '{}',
  availability_status text not null check (availability_status in ('Available', 'Limited', 'Full')),
  phone text not null,
  last_updated text not null default 'Just now'
);

create table if not exists public.blood_donors (
  id text primary key,
  name text not null,
  blood_group text not null check (blood_group in ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  location text not null,
  lat double precision not null,
  lng double precision not null,
  available boolean not null default true,
  contact_phone text not null,
  last_donated text not null default 'Newly Registered',
  blood_bank_verification_note text not null default 'Requires hospital blood bank cross-match verification before transfusion.',
  created_at timestamptz not null default now()
);

create table if not exists public.ambulances (
  id text primary key,
  unit_code text not null,
  type text not null,
  location text not null,
  lat double precision not null,
  lng double precision not null,
  status text not null check (status in ('Available', 'Dispatched', 'Maintenance')),
  eta_minutes integer,
  crew_lead text not null
);

create table if not exists public.volunteers (
  id text primary key,
  name text not null,
  skills text[] not null default '{}',
  location text not null,
  lat double precision not null,
  lng double precision not null,
  available boolean not null default true,
  phone text not null,
  assigned_request_id text,
  task_status text not null check (task_status in ('Standby', 'Assigned', 'En Route', 'On Site', 'Completed')) default 'Standby',
  avatar_preview text,
  created_at timestamptz not null default now()
);

create table if not exists public.emergency_requests (
  id text primary key,
  requester_name text not null,
  contact text not null,
  category text not null,
  blood_group text not null default 'Not Applicable',
  location text not null,
  lat double precision not null default 19.076,
  lng double precision not null default 72.8777,
  description text not null,
  priority text not null check (priority in ('Critical', 'High', 'Medium', 'Low')),
  ai_suggested_category text,
  ai_suggested_priority text,
  ai_summary text,
  ai_source text,
  status text not null check (status in ('Submitted', 'Reviewed', 'Assigned', 'In Progress', 'Resolved')) default 'Submitted',
  assigned_hospital text,
  assigned_ambulance text,
  assigned_volunteer text,
  attachment_preview text,
  attachment_name text,
  timeline jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable public read/write policies for demo/mini-project usage without login
alter table public.hospitals enable row level security;
alter table public.blood_donors enable row level security;
alter table public.ambulances enable row level security;
alter table public.volunteers enable row level security;
alter table public.emergency_requests enable row level security;

drop policy if exists "Public access hospitals" on public.hospitals;
create policy "Public access hospitals" on public.hospitals for all using (true) with check (true);

drop policy if exists "Public access blood_donors" on public.blood_donors;
create policy "Public access blood_donors" on public.blood_donors for all using (true) with check (true);

drop policy if exists "Public access ambulances" on public.ambulances;
create policy "Public access ambulances" on public.ambulances for all using (true) with check (true);

drop policy if exists "Public access volunteers" on public.volunteers;
create policy "Public access volunteers" on public.volunteers for all using (true) with check (true);

drop policy if exists "Public access emergency_requests" on public.emergency_requests;
create policy "Public access emergency_requests" on public.emergency_requests for all using (true) with check (true);
