const { createClient } = require('@supabase/supabase-js')

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

// We need to run SQL - use the postgres connection via supabase CLI
const sql = `
-- Fix profiles RLS - simple self-read only, no recursion
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;

CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Fix clients RLS - use auth.jwt() to avoid recursion
DROP POLICY IF EXISTS "Admins full access to clients" ON clients;
DROP POLICY IF EXISTS "Clients can view own record" ON clients;

CREATE POLICY "Admins full access to clients" ON clients
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Clients can view own record" ON clients
  FOR SELECT USING (auth_user_id = auth.uid());

-- Fix collections RLS
DROP POLICY IF EXISTS "Admins full access to collections" ON collections;
DROP POLICY IF EXISTS "Clients can view own collections" ON collections;

CREATE POLICY "Admins full access to collections" ON collections
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Clients can view own collections" ON collections
  FOR SELECT USING (
    client_id IN (SELECT id FROM clients WHERE auth_user_id = auth.uid())
  );

-- Fix devices RLS
DROP POLICY IF EXISTS "Admins full access to devices" ON devices;
DROP POLICY IF EXISTS "Clients can view own devices" ON devices;

CREATE POLICY "Admins full access to devices" ON devices
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');
CREATE POLICY "Clients can view own devices" ON devices
  FOR SELECT USING (
    client_id IN (SELECT id FROM clients WHERE auth_user_id = auth.uid())
  );

-- Fix audit log RLS
DROP POLICY IF EXISTS "Admins can view audit log" ON audit_log;

CREATE POLICY "Admins can view audit log" ON audit_log
  FOR SELECT USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- Fix company settings RLS
DROP POLICY IF EXISTS "Admins full access to settings" ON company_settings;

CREATE POLICY "Admins full access to settings" ON company_settings
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');
`

console.log('SQL to run in Supabase SQL Editor:')
console.log('=====================================')
console.log(sql)
