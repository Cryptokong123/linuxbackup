import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { DeviceForm } from '@/components/admin/device-form'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function EditDevicePage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  const [{ data: device }, { data: collections }] = await Promise.all([
    supabase.from('devices').select('*').eq('id', params.id).single(),
    supabase.from('collections').select('id, waste_transfer_note_ref, clients(company_name)').order('collection_date', { ascending: false }),
  ])

  if (!device) notFound()

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Button asChild variant="ghost" size="sm">
          <Link href={`/admin/collections/${device.collection_id}`}><ArrowLeft className="h-4 w-4 mr-1" />Back to Collection</Link>
        </Button>
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Edit Device</h1>
      <p className="text-gray-500 text-sm mb-8 font-mono">{device.asset_id}</p>
      <DeviceForm collections={collections || []} device={device} />
    </div>
  )
}
