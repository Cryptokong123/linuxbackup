import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { company_name, address_line1, address_line2, city, postcode, phone, email, waste_carrier_reg } = body

  // Upsert — only one settings row
  const { data: existing } = await supabase.from('company_settings').select('id').single()

  const payload = { company_name, address_line1, address_line2: address_line2 || null, city, postcode, phone, email, waste_carrier_reg, updated_at: new Date().toISOString() }

  const { data, error } = existing
    ? await supabase.from('company_settings').update(payload).eq('id', existing.id).select().single()
    : await supabase.from('company_settings').insert(payload).select().single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json(data)
}
