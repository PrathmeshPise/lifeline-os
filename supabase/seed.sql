-- LifeLine OS — Initial Seed Data for Supabase
-- Run this after schema.sql in Supabase -> SQL Editor -> Run.

insert into public.hospitals (id, name, location, lat, lng, available_beds, total_beds, icu_available, icu_total, facilities, availability_status, phone, last_updated)
values
  ('hosp-1', 'Metro Central General Hospital (Simulated)', 'Downtown Sector 4 — Simulated Zone', 19.0760, 72.8777, 28, 180, 6, 24, array['Trauma Level 1', 'Blood Bank', '24/7 CT Scan', 'Cardiac ICU'], 'Available', '+91-22-5550-0101', '2 mins ago'),
  ('hosp-2', 'St. Jude Emergency Care Center (Simulated)', 'North Ridge — Simulated Zone', 19.1136, 72.8697, 7, 110, 2, 16, array['Burn Unit', 'Blood Storage', 'Pediatric ER', 'Ventilator Support'], 'Limited', '+91-22-5550-0102', '5 mins ago'),
  ('hosp-3', 'Harborview Trauma Institute (Simulated)', 'Harbor District — Simulated Zone', 19.0422, 72.8551, 0, 140, 0, 20, array['Trauma Level 1', 'Neurosurgery', 'Helipad', 'Blood Bank'], 'Full', '+91-22-5550-0103', '1 min ago'),
  ('hosp-4', 'Eastside Lifeline Medical Hub (Simulated)', 'East Corridor — Simulated Zone', 19.0885, 72.9125, 19, 95, 5, 14, array['Emergency ER', 'Orthopedic Trauma', 'Blood Bank', 'Dialysis'], 'Available', '+91-22-5550-0104', '4 mins ago')
on conflict (id) do nothing;

insert into public.blood_donors (id, name, blood_group, location, lat, lng, available, contact_phone, last_donated)
values
  ('don-1', 'Aarav Sharma (Demo Donor)', 'O-', 'Downtown Sector 4', 19.0810, 72.8810, true, '+91-98200-11001', '4 months ago'),
  ('don-2', 'Priya Nair (Demo Donor)', 'A+', 'North Ridge', 19.1090, 72.8620, true, '+91-98200-11002', '5 months ago'),
  ('don-3', 'Rohan Kulkarni (Demo Donor)', 'B+', 'East Corridor', 19.0680, 72.9010, true, '+91-98200-11003', '3 months ago'),
  ('don-4', 'Meera Iyer (Demo Donor)', 'AB-', 'Harbor District', 19.0490, 72.8610, false, '+91-98200-11004', '3 weeks ago'),
  ('don-5', 'Kabir Verma (Demo Donor)', 'O+', 'Downtown Sector 4', 19.0710, 72.8720, true, '+91-98200-11005', '6 months ago'),
  ('don-6', 'Sneha Joshi (Demo Donor)', 'B-', 'North Ridge', 19.1180, 72.8780, true, '+91-98200-11006', '5 months ago')
on conflict (id) do nothing;

insert into public.ambulances (id, unit_code, type, location, lat, lng, status, eta_minutes, crew_lead)
values
  ('amb-1', 'AMB-101 (Simulated)', 'ALS (Advanced Life Support)', 'Downtown Sector 4', 19.0785, 72.8845, 'Available', 6, 'Paramedic K. Deshmukh'),
  ('amb-2', 'AMB-204 (Simulated)', 'Trauma Rescue', 'North Ridge', 19.1045, 72.8740, 'Dispatched', 4, 'Paramedic S. Menon'),
  ('amb-3', 'AMB-309 (Simulated)', 'BLS (Basic Life Support)', 'East Corridor', 19.0840, 72.9080, 'Available', 8, 'Paramedic R. Patil'),
  ('amb-4', 'AMB-412 (Simulated)', 'ALS (Advanced Life Support)', 'Harbor District', 19.0465, 72.8510, 'Maintenance', null, 'Paramedic A. Khan')
on conflict (id) do nothing;

insert into public.volunteers (id, name, skills, location, lat, lng, available, phone, assigned_request_id, task_status)
values
  ('vol-1', 'Ananya Rao (Demo Volunteer)', array['First Aid & CPR', 'Traffic Crowd Control', 'Multilingual'], 'Downtown Sector 4', 19.0740, 72.8790, true, '+91-98111-22001', 'REQ-2026-1001', 'En Route'),
  ('vol-2', 'Vikram Singh (Demo Volunteer)', array['Search & Rescue', 'Trauma Support', 'Emergency Driving'], 'North Ridge', 19.1110, 72.8650, true, '+91-98111-22002', null, 'Standby'),
  ('vol-3', 'Neha Kapoor (Demo Volunteer)', array['Blood Bank Liaison', 'Triage Intake', 'First Aid'], 'East Corridor', 19.0910, 72.9050, true, '+91-98111-22003', null, 'Standby'),
  ('vol-4', 'Arjun Malhotra (Demo Volunteer)', array['Fire Safety', 'Evacuation Logistics'], 'Harbor District', 19.0450, 72.8580, false, '+91-98111-22004', 'REQ-2026-1003', 'On Site')
on conflict (id) do nothing;

insert into public.emergency_requests (id, requester_name, contact, category, blood_group, location, lat, lng, description, priority, ai_suggested_category, ai_suggested_priority, ai_summary, ai_source, status, assigned_hospital, assigned_ambulance, assigned_volunteer, timeline)
values
  (
    'REQ-2026-1001',
    'Rajesh Mehta (Demo)',
    '+91-98000-44101',
    'Road Accident',
    'O-',
    'Downtown Sector 4 — Highway Junction',
    19.0770,
    72.8820,
    'Two-vehicle collision near Sector 4 overpass. One passenger experiencing heavy bleeding and suspected fracture; urgent trauma ambulance and O- blood standby requested.',
    'Critical',
    'Road Accident',
    'Critical',
    'Multi-vehicle collision with active bleeding and suspected fracture; trauma ALS unit and blood-bank coordination flagged.',
    'rule-based-fallback',
    'In Progress',
    'Metro Central General Hospital (Simulated)',
    'AMB-204 (Simulated)',
    'Ananya Rao (Demo Volunteer)',
    '[{"status":"Submitted","timestamp":"22:45","note":"Emergency request logged via LifeLine OS intake portal."},{"status":"Reviewed","timestamp":"22:47","note":"Human coordinator verified Critical priority suggestion."},{"status":"Assigned","timestamp":"22:50","note":"Assigned AMB-204, Metro Central General Hospital, and volunteer Ananya Rao."},{"status":"In Progress","timestamp":"23:02","note":"Ambulance and volunteer en route to Sector 4 overpass."}]'::jsonb
  ),
  (
    'REQ-2026-1002',
    'Dr. Kavita Sen (Demo)',
    '+91-98000-44102',
    'Blood Request',
    'A+',
    'North Ridge — St. Jude Care Center',
    19.1130,
    72.8690,
    'Emergency surgical procedure requires 2 units of A+ packed red cells pending blood bank cross-match.',
    'High',
    'Blood Request',
    'High',
    'Urgent A+ blood unit coordination requested for surgical case; blood bank cross-match required.',
    'rule-based-fallback',
    'Reviewed',
    'St. Jude Emergency Care Center (Simulated)',
    null,
    null,
    '[{"status":"Submitted","timestamp":"22:55","note":"Surgical blood coordination request submitted."},{"status":"Reviewed","timestamp":"23:05","note":"Matched nearby eligible A+ donors for blood-bank verification."}]'::jsonb
  ),
  (
    'REQ-2026-1003',
    'Farhan Sheikh (Demo)',
    '+91-98000-44103',
    'Fire & Rescue',
    'Not Applicable',
    'Harbor District — Warehouse Lane 7',
    19.0440,
    72.8560,
    'Electrical smoke reported on ground floor of storage unit; two workers reporting mild smoke inhalation.',
    'High',
    'Fire & Rescue',
    'High',
    'Electrical fire/smoke incident with two mild inhalation cases; evacuation volunteer on site.',
    'rule-based-fallback',
    'Assigned',
    'Eastside Lifeline Medical Hub (Simulated)',
    null,
    'Arjun Malhotra (Demo Volunteer)',
    '[{"status":"Submitted","timestamp":"22:20","note":"Fire and smoke inhalation report received."},{"status":"Reviewed","timestamp":"22:24","note":"Escalated as High priority for respiratory triage."},{"status":"Assigned","timestamp":"22:40","note":"Evacuation volunteer Arjun Malhotra assigned on site."}]'::jsonb
  ),
  (
    'REQ-2026-1004',
    'Lakshmi Devi (Demo)',
    '+91-98000-44104',
    'Medical Emergency',
    'Not Applicable',
    'East Corridor — Block C Apartments',
    19.0890,
    72.9090,
    'Elderly resident experienced sudden dizziness and high blood pressure; transported safely for observation.',
    'Medium',
    'Medical Emergency',
    'Medium',
    'Hypertensive dizziness episode resolved with outpatient stabilization.',
    'rule-based-fallback',
    'Resolved',
    'Eastside Lifeline Medical Hub (Simulated)',
    'AMB-309 (Simulated)',
    null,
    '[{"status":"Submitted","timestamp":"20:15","note":"Medical assistance request submitted."},{"status":"Reviewed","timestamp":"20:18","note":"Triaged as Medium priority."},{"status":"Assigned","timestamp":"20:22","note":"AMB-309 dispatched."},{"status":"In Progress","timestamp":"20:35","note":"Patient transported to Eastside Medical Hub."},{"status":"Resolved","timestamp":"21:30","note":"Patient stabilized; request closed."}]'::jsonb
  )
on conflict (id) do nothing;
