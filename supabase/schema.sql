-- LifeLine OS — Supabase / PostgreSQL Schema (Prototype)
-- Run this SQL in your Supabase SQL Editor to provision live tables.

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
  last_updated timestamptz not null default now()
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
  last_donated text,
  verified_by_blood_bank boolean not null default false,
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
  created_at timestamptz not null default now()
);

create table if not exists public.emergency_requests (
  id text primary key,
  requester_name text not null,
  contact text not null,
  category text not null,
  blood_group text not null default 'Not Applicable',
  location text not null,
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
  attachment_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
