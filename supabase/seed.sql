-- Sample seed records for Supabase (Clearly labelled simulated demo data)

insert into public.hospitals (id, name, location, lat, lng, available_beds, total_beds, icu_available, icu_total, facilities, availability_status, phone)
values
  ('hosp-1', 'Metro Central General Hospital (Demo)', 'Downtown Sector 4', 19.0760, 72.8777, 28, 180, 6, 24, array['Trauma Level 1', 'Blood Bank', '24/7 CT Scan', 'Cardiac ICU'], 'Available', '+91-22-5550-0101'),
  ('hosp-2', 'St. Jude Emergency Care Center (Demo)', 'North Ridge', 19.1136, 72.8697, 7, 110, 2, 16, array['Burn Unit', 'Blood Storage', 'Pediatric ER'], 'Limited', '+91-22-5550-0102'),
  ('hosp-3', 'Harborview Trauma Institute (Demo)', 'Harbor District', 19.0422, 72.8551, 0, 140, 0, 20, array['Trauma Level 1', 'Neurosurgery', 'Helipad'], 'Full', '+91-22-5550-0103')
on conflict (id) do nothing;

insert into public.blood_donors (id, name, blood_group, location, lat, lng, available, contact_phone, last_donated, verified_by_blood_bank)
values
  ('don-1', 'Aarav Sharma (Demo)', 'O-', 'Downtown Sector 4', 19.0810, 72.8810, true, '+91-98200-11001', '4 months ago', false),
  ('don-2', 'Priya Nair (Demo)', 'A+', 'North Ridge', 19.1090, 72.8620, true, '+91-98200-11002', '5 months ago', false),
  ('don-3', 'Rohan Kulkarni (Demo)', 'B+', 'East Corridor', 19.0680, 72.9010, true, '+91-98200-11003', '3 months ago', false)
on conflict (id) do nothing;
