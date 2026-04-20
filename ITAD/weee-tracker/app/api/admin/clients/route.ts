import { createClient, createServiceClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { company_name, contact_name, email, phone, address_line1, address_line2, city, postcode, company_reg_number, notes } = body

  if (!company_name || !contact_name || !email || !phone || !address_line1 || !city || !postcode) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('clients')
    .insert({ company_name, contact_name, email, phone, address_line1, address_line2: address_line2 || null, city, postcode, company_reg_number: company_reg_number || null, notes: notes || null })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Audit log
  await supabase.from('audit_log').insert({ user_id: user.id, action: 'CREATE', table_name: 'clients', record_id: data.id, changes: data })

  return NextResponse.json(data)
}
