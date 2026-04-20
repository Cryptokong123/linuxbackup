import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { client_id, collection_date, collection_address, collected_by, item_count_received, collection_condition, status, notes } = body

  if (!client_id || !collection_date || !collection_address || !collected_by || !item_count_received || !collection_condition) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  // Generate WTN reference
  const year = new Date(collection_date).getFullYear()
  const { count } = await supabase.from('collections').select('*', { count: 'exact', head: true }).like('waste_transfer_note_ref', `WTN-${year}-%`)
  const seq = (count || 0) + 1
  const waste_transfer_note_ref = `WTN-${year}-${String(seq).padStart(5, '0')}`

  const { data, error } = await supabase
    .from('collections')
    .insert({ client_id, collection_date, collection_address, collected_by, waste_transfer_note_ref, item_count_received: parseInt(item_count_received), collection_condition, status: status || 'pending', notes: notes || null })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await supabase.from('audit_log').insert({ user_id: user.id, action: 'CREATE', table_name: 'collections', record_id: data.id, changes: data })

  return NextResponse.json(data)
}
