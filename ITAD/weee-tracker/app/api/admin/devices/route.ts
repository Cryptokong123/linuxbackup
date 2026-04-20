import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { collection_id, make, model, serial_number, device_type, condition_received, hdd_present, hdd_wiped, wipe_standard, date_received, date_processed, outcome, atf_reference, notes } = body

  if (!collection_id || !make || !model || !serial_number || !device_type || !date_received) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  // Get client_id from collection
  const { data: collection } = await supabase.from('collections').select('client_id').eq('id', collection_id).single()
  if (!collection) return NextResponse.json({ error: 'Collection not found' }, { status: 404 })

  // Generate asset_id and cert_ref
  const year = new Date(date_received).getFullYear()
  const { count: assetCount } = await supabase.from('devices').select('*', { count: 'exact', head: true }).like('asset_id', `REC-${year}-%`)
  const { count: certCount } = await supabase.from('devices').select('*', { count: 'exact', head: true }).like('certificate_ref', `CERT-${year}-%`)
  const assetSeq = (assetCount || 0) + 1
  const certSeq = (certCount || 0) + 1
  const asset_id = `REC-${year}-${String(assetSeq).padStart(5, '0')}`
  const certificate_ref = `CERT-${year}-${String(certSeq).padStart(5, '0')}`

  const { data, error } = await supabase
    .from('devices')
    .insert({
      collection_id, client_id: collection.client_id, make, model, serial_number,
      device_type, condition_received, hdd_present, hdd_wiped,
      wipe_standard: wipe_standard || null, date_received,
      date_processed: date_processed || null, outcome: outcome || 'pending',
      atf_reference: atf_reference || null, notes: notes || null,
      asset_id, certificate_ref,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await supabase.from('audit_log').insert({ user_id: user.id, action: 'CREATE', table_name: 'devices', record_id: data.id, changes: data })

  return NextResponse.json(data)
}
