import { createClient } from '@/lib/supabase/server'
import { DeviceForm } from '@/components/admin/device-form'

export default async function NewDevicePage({ searchParams }: { searchParams: { collection?: string } }) {
  const supabase = createClient()
  const { data: collections } = await supabase
    .from('collections')
    .select('id, waste_transfer_note_ref, clients(company_name)')
    .order('collection_date', { ascending: false })

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Add Device</h1>
      <p className="text-gray-500 text-sm mb-8">Log a new device to a collection</p>
      <DeviceForm collections={collections || []} defaultCollectionId={searchParams.collection} />
    </div>
  )
}
