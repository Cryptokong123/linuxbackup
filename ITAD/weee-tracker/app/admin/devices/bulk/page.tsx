import { createClient } from '@/lib/supabase/server'
import { BulkDeviceGrid } from '@/components/admin/bulk-device-grid'

export default async function BulkDevicePage({ searchParams }: { searchParams: { collection?: string } }) {
  const supabase = createClient()
  const { data: collections } = await supabase
    .from('collections')
    .select('id, waste_transfer_note_ref, clients(company_name)')
    .order('collection_date', { ascending: false })

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Bulk Add Devices</h1>
        <p className="text-gray-500 text-sm mt-1">
          Enter multiple devices at once — tab between cells, right-click to copy/paste down, or paste directly from Excel/spreadsheet
        </p>
      </div>
      <BulkDeviceGrid collections={collections || []} defaultCollectionId={searchParams.collection} />
    </div>
  )
}
