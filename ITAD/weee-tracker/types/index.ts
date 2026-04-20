export type UserRole = 'admin' | 'client'

export interface Profile {
  id: string
  role: UserRole
  created_at: string
}

export interface Client {
  id: string
  company_name: string
  contact_name: string
  email: string
  phone: string
  address_line1: string
  address_line2?: string
  city: string
  postcode: string
  company_reg_number?: string
  notes?: string
  created_at: string
  is_active: boolean
  auth_user_id?: string
}

export type CollectionStatus = 'pending' | 'in_progress' | 'complete'

export interface Collection {
  id: string
  client_id: string
  collection_date: string
  collection_address: string
  collected_by: string
  waste_transfer_note_ref: string
  item_count_received: number
  collection_condition: string
  status: CollectionStatus
  notes?: string
  created_at: string
  clients?: Client
}

export type DeviceType = 'laptop' | 'desktop' | 'monitor' | 'tablet' | 'server' | 'other'
export type ConditionReceived = 'working' | 'faulty' | 'unknown'
export type HddPresent = 'yes' | 'no' | 'removed_by_client'
export type HddWiped = 'yes' | 'no' | 'na'
export type DeviceOutcome = 'reused' | 'parts' | 'recycled' | 'destroyed' | 'pending'

export interface Device {
  id: string
  asset_id: string
  collection_id: string
  client_id: string
  make: string
  model: string
  serial_number: string
  device_type: DeviceType
  condition_received: ConditionReceived
  hdd_present: HddPresent
  hdd_wiped: HddWiped
  wipe_standard?: string
  date_received: string
  date_processed?: string
  outcome: DeviceOutcome
  atf_reference?: string
  certificate_ref: string
  notes?: string
  created_at: string
  updated_at: string
  collections?: Collection
  clients?: Client
}

export interface AuditLog {
  id: string
  user_id: string
  action: string
  table_name: string
  record_id: string
  changes: Record<string, unknown>
  created_at: string
}

export interface CompanySettings {
  id: string
  company_name: string
  address_line1: string
  address_line2?: string
  city: string
  postcode: string
  phone: string
  email: string
  waste_carrier_reg: string
  logo_url?: string
  updated_at: string
}

export interface AdminStats {
  totalDevicesThisMonth: number
  totalDevicesThisYear: number
  totalClients: number
  pendingCollections: number
  outcomeBreakdown: Record<DeviceOutcome, number>
  collectionsThisMonth: number
}
