import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Truck } from 'lucide-react'
import Link from 'next/link'
import { formatDate, STATUS_COLORS, STATUS_LABELS } from '@/lib/utils'

export default async function PortalCollectionsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: client } = await supabase.from('clients').select('id').eq('auth_user_id', user.id).single()
  if (!client) redirect('/portal')

  const { data: collections } = await supabase
    .from('collections')
    .select('*')
    .eq('client_id', client.id)
    .order('collection_date', { ascending: false })

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Collections</h1>

      {!collections?.length ? (
        <div className="text-center py-20 text-gray-400">
          <Truck className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No collections yet</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Reference</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Date</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Items</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Status</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {collections.map((col: any) => (
                <tr key={col.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-mono text-xs font-medium">{col.waste_transfer_note_ref}</td>
                  <td className="px-6 py-4 text-gray-600">{formatDate(col.collection_date)}</td>
                  <td className="px-6 py-4 text-gray-600">{col.item_count_received}</td>
                  <td className="px-6 py-4"><Badge className={STATUS_COLORS[col.status]}>{STATUS_LABELS[col.status]}</Badge></td>
                  <td className="px-6 py-4 text-right">
                    <Link href={`/portal/collections/${col.id}`} className="text-blue-600 hover:underline text-sm">View</Link>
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
