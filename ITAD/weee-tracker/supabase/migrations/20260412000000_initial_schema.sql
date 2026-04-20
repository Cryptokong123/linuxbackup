-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- PROFILES (extends Supabase auth.users)
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('admin', 'client')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, role)
  VALUES (NEW.id, 'client');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- CLIENTS
-- ============================================================
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  postcode TEXT NOT NULL,
  company_reg_number TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  auth_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- ============================================================
-- COLLECTIONS
-- ============================================================
CREATE TYPE collection_status AS ENUM ('pending', 'in_progress', 'complete');

CREATE TABLE collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
  collection_date DATE NOT NULL,
  collection_address TEXT NOT NULL,
  collected_by TEXT NOT NULL,
  waste_transfer_note_ref TEXT NOT NULL UNIQUE,
  item_count_received INTEGER NOT NULL CHECK (item_count_received > 0),
  collection_condition TEXT NOT NULL,
  status collection_status NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- DEVICES
-- ============================================================
CREATE TYPE device_type AS ENUM ('laptop', 'desktop', 'monitor', 'tablet', 'server', 'other');
CREATE TYPE condition_received AS ENUM ('working', 'faulty', 'unknown');
CREATE TYPE hdd_present AS ENUM ('yes', 'no', 'removed_by_client');
CREATE TYPE hdd_wiped AS ENUM ('yes', 'no', 'na');
CREATE TYPE device_outcome AS ENUM ('reused', 'parts', 'recycled', 'destroyed', 'pending');

CREATE TABLE devices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  asset_id TEXT NOT NULL UNIQUE,
  collection_id UUID NOT NULL REFERENCES collections(id) ON DELETE RESTRICT,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  serial_number TEXT NOT NULL,
  device_type device_type NOT NULL,
  condition_received condition_received NOT NULL DEFAULT 'unknown',
  hdd_present hdd_present NOT NULL DEFAULT 'yes',
  hdd_wiped hdd_wiped NOT NULL DEFAULT 'na',
  wipe_standard TEXT,
  date_received DATE NOT NULL,
  date_processed DATE,
  outcome device_outcome NOT NULL DEFAULT 'pending',
  atf_reference TEXT,
  certificate_ref TEXT NOT NULL UNIQUE,
  notes TEXT,
  -- Future fields (built now, activated later)
  drive_shredding_ref TEXT,
  weight_kg NUMERIC(8,2),
  remarketing_value_gbp NUMERIC(10,2),
  adisa_cert_ref TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER devices_updated_at
  BEFORE UPDATE ON devices
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- AUDIT LOG (immutable — no UPDATE/DELETE allowed via RLS)
-- ============================================================
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  action TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID,
  changes JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- COMPANY SETTINGS
-- ============================================================
CREATE TABLE company_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name TEXT NOT NULL DEFAULT 'Your Company Name',
  address_line1 TEXT NOT NULL DEFAULT '',
  address_line2 TEXT,
  city TEXT NOT NULL DEFAULT '',
  postcode TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  waste_carrier_reg TEXT NOT NULL DEFAULT '',
  logo_url TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- Profiles: users can only read their own
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Clients: admins full access, clients see only their own record
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins full access to clients" ON clients
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Clients can view own record" ON clients FOR SELECT
  USING (auth_user_id = auth.uid());

-- Collections: admins full access, clients see only their own
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins full access to collections" ON collections
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Clients can view own collections" ON collections FOR SELECT
  USING (
    client_id IN (SELECT id FROM clients WHERE auth_user_id = auth.uid())
  );

-- Devices: admins full access, clients see only their own
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins full access to devices" ON devices
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Clients can view own devices" ON devices FOR SELECT
  USING (
    client_id IN (SELECT id FROM clients WHERE auth_user_id = auth.uid())
  );

-- Audit log: admins can read, anyone can insert, no updates/deletes
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view audit log" ON audit_log FOR SELECT
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Authenticated users can insert audit log" ON audit_log FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Company settings: admins only
ALTER TABLE company_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins full access to settings" ON company_settings
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Authenticated users can read settings" ON company_settings FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- ============================================================
-- INDEXES for performance
-- ============================================================
CREATE INDEX idx_collections_client_id ON collections(client_id);
CREATE INDEX idx_collections_status ON collections(status);
CREATE INDEX idx_devices_collection_id ON devices(collection_id);
CREATE INDEX idx_devices_client_id ON devices(client_id);
CREATE INDEX idx_devices_outcome ON devices(outcome);
CREATE INDEX idx_devices_created_at ON devices(created_at);
CREATE INDEX idx_audit_log_user_id ON audit_log(user_id);
CREATE INDEX idx_audit_log_table_record ON audit_log(table_name, record_id);
