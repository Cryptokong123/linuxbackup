import { createClient } from '@/lib/supabase/server'
import { renderToBuffer } from '@react-pdf/renderer'
import { WEEEDisposalCertificatePDF } from '@/lib/pdf/templates'
import { NextResponse } from 'next/server'
import React from 'react'

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient()

  const [{ data: collection }, { data: devices }, { data: settings }] = await Promise.all([
    supabase.from('collections').select('*, clients(*)').eq('id', params.id).single(),
    supabase.from('devices').select('*').eq('collection_id', params.id).order('asset_id'),
    supabase.from('company_settings').select('*').single(),
  ])

  if (!collection) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const defaultSettings = settings || {
    id: '', company_name: 'Your Company Name', address_line1: 'Your Address',
    city: 'City', postcode: 'Postcode', phone: '01234 567890',
    email: 'info@yourcompany.com', waste_carrier_reg: 'CBDU000000', updated_at: '',
  }

  const buffer = await renderToBuffer(
    React.createElement(WEEEDisposalCertificatePDF, {
      collection: collection as any,
      devices: devices || [],
      settings: defaultSettings as any,
    })
  )

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="WEEE-Certificate-${collection.waste_transfer_note_ref}.pdf"`,
    },
  })
}
