import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { collection_date, collection_address, collected_by, item_count_received, collection_condition, status, notes } = body

  const { data, error } = await supabase
    .from('collections')
    .update({ collection_date, collection_address, collected_by, item_count_received: parseInt(item_count_received), collection_condition, status, notes: notes || null })
    .eq('id', params.id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await supabase.from('audit_log').insert({ user_id: user.id, action: 'UPDATE', table_name: 'collections', record_id: params.id, changes: body })

  return NextResponse.json(data)
}
