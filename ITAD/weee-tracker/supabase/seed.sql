-- ============================================================
-- SEED: Create admin user
-- ============================================================
-- Run this AFTER creating your admin user via Supabase Auth dashboard
-- or via the Supabase CLI: supabase auth create-user --email admin@yourcompany.com --password yourpassword
--
-- Then run this SQL in the Supabase SQL editor, replacing the UUID
-- with the actual user ID from auth.users:
--
-- UPDATE profiles SET role = 'admin' WHERE id = 'YOUR-ADMIN-USER-UUID-HERE';
--
-- ============================================================
-- SEED: Default company settings
-- ============================================================
INSERT INTO company_settings (company_name, address_line1, city, postcode, phone, email, waste_carrier_reg)
VALUES (
  'Your WEEE Company Ltd',
  '1 Recycling Way',
  'Your City',
  'AB1 2CD',
  '01234 567890',
  'info@yourweeecompany.com',
  'CBDU000000'
) ON CONFLICT DO NOTHING;
