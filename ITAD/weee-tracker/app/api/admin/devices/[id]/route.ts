import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { make, model, serial_number, device_type, condition_received, hdd_present, hdd_wiped, wipe_standard, date_received, date_processed, outcome, atf_reference, notes } = body

  const { data, error } = await supabase
    .from('devices')
    .update({
      make, model, serial_number, device_type, condition_received,
      hdd_present, hdd_wiped, wipe_standard: wipe_standard || null,
      date_received, date_processed: date_processed || null,
      outcome, atf_reference: atf_reference || null, notes: notes || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', params.id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await supabase.from('audit_log').insert({ user_id: user.id, action: 'UPDATE', table_name: 'devices', record_id: params.id, changes: body })

  return NextResponse.json(data)
}
