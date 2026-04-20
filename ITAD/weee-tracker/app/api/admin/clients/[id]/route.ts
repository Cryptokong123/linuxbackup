import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { company_name, contact_name, email, phone, address_line1, address_line2, city, postcode, company_reg_number, notes, is_active } = body

  const { data, error } = await supabase
    .from('clients')
    .update({ company_name, contact_name, email, phone, address_line1, address_line2: address_line2 || null, city, postcode, company_reg_number: company_reg_number || null, notes: notes || null, ...(is_active !== undefined ? { is_active } : {}) })
    .eq('id', params.id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await supabase.from('audit_log').insert({ user_id: user.id, action: 'UPDATE', table_name: 'clients', record_id: params.id, changes: body })

  return NextResponse.json(data)
}
