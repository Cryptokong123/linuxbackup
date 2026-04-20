import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, Truck } from 'lucide-react'
import Link from 'next/link'
import { formatDate, STATUS_COLORS, STATUS_LABELS } from '@/lib/utils'

export default async function CollectionsPage() {
  const supabase = createClient()
  const { data: collections } = await supabase
    .from('collections')
    .select('*, clients(company_name)')
    .order('collection_date', { ascending: false })

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Collections</h1>
          <p className="text-gray-500 text-sm mt-1">{collections?.length ?? 0} total collections</p>
        </div>
        <Button asChild>
          <Link href="/admin/collections/new"><Plus className="h-4 w-4 mr-1" />New Collection</Link>
        </Button>
      </div>

      {!collections?.length ? (
        <div className="text-center py-20 text-gray-400">
          <Truck className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No collections yet</p>
          <p className="text-sm mt-1">Log your first WEEE collection</p>
          <Button asChild className="mt-4">
            <Link href="/admin/collections/new">New Collection</Link>
          </Button>
        </div>
      ) : (
        <div className="bg-white rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-6 py-3 font-medium text-gray-500">WTN Reference</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Client</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Date</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Items</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Collected By</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Status</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {collections.map((col: any) => (
                <tr key={col.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-mono text-xs">{col.waste_transfer_note_ref}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{col.clients?.company_name}</td>
                  <td className="px-6 py-4 text-gray-600">{formatDate(col.collection_date)}</td>
                  <td className="px-6 py-4 text-gray-600">{col.item_count_received}</td>
                  <td className="px-6 py-4 text-gray-600">{col.collected_by}</td>
                  <td className="px-6 py-4">
                    <Badge className={STATUS_COLORS[col.status]}>{STATUS_LABELS[col.status]}</Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/admin/collections/${col.id}`}>View</Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
