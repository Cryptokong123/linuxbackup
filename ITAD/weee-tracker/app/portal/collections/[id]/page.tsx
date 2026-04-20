import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDate, STATUS_COLORS, STATUS_LABELS, OUTCOME_COLORS, OUTCOME_LABELS, DEVICE_TYPE_LABELS } from '@/lib/utils'
import { DownloadButton } from '@/components/admin/download-button'
import { ArrowLeft, Monitor } from 'lucide-react'
import Link from 'next/link'

export default async function PortalCollectionDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: client } = await supabase.from('clients').select('id').eq('auth_user_id', user.id).single()
  if (!client) redirect('/portal')

  // RLS ensures client can only see their own data, but double-check
  const { data: collection } = await supabase
    .from('collections')
    .select('*')
    .eq('id', params.id)
    .eq('client_id', client.id)
    .single()

  if (!collection) notFound()

  const { data: devices } = await supabase
    .from('devices')
    .select('*')
    .eq('collection_id', params.id)
    .order('asset_id')

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/portal/collections" className="text-gray-500 hover:text-gray-700">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-gray-900">{collection.waste_transfer_note_ref}</h1>
            <Badge className={STATUS_COLORS[collection.status]}>{STATUS_LABELS[collection.status]}</Badge>
          </div>
          <p className="text-sm text-gray-500">{formatDate(collection.collection_date)}</p>
        </div>
      </div>

      {/* Collection info */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 text-sm">
        <div className="bg-white rounded-lg border p-4">
          <p className="text-gray-500 text-xs">Collection Date</p>
          <p className="font-medium mt-1">{formatDate(collection.collection_date)}</p>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <p className="text-gray-500 text-xs">Collected By</p>
          <p className="font-medium mt-1">{collection.collected_by}</p>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <p className="text-gray-500 text-xs">Items Received</p>
          <p className="font-medium mt-1">{collection.item_count_received}</p>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <p className="text-gray-500 text-xs">Devices Logged</p>
          <p className="font-medium mt-1">{devices?.length ?? 0}</p>
        </div>
      </div>

      {/* Documents */}
      <Card className="mb-6">
        <CardHeader><CardTitle className="text-base">Download Documents</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <DownloadButton label="WEEE Disposal Certificate" description="Official disposal certificate" href={`/api/pdf/disposal/${params.id}`} />
            <DownloadButton label="Asset Audit Report" description="Full device list" href={`/api/pdf/audit/${params.id}`} />
            <DownloadButton label="Waste Transfer Note" description="Legal WTN document" href={`/api/pdf/wtn/${params.id}`} />
          </div>
        </CardContent>
      </Card>

      {/* Devices */}
      <Card>
        <CardHeader><CardTitle className="text-base">Devices ({devices?.length ?? 0})</CardTitle></CardHeader>
        <CardContent>
          {!devices?.length ? (
            <div className="text-center py-8 text-gray-400">
              <Monitor className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Devices are being processed</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b">
                  <tr>
                    <th className="text-left py-2 font-medium text-gray-500">Asset ID</th>
                    <th className="text-left py-2 font-medium text-gray-500">Make / Model</th>
                    <th className="text-left py-2 font-medium text-gray-500">Serial</th>
                    <th className="text-left py-2 font-medium text-gray-500">Type</th>
                    <th className="text-left py-2 font-medium text-gray-500">Outcome</th>
                    <th className="text-left py-2 font-medium text-gray-500">Processed</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {devices.map((d: any) => (
                    <tr key={d.id}>
                      <td className="py-3 font-mono text-xs">{d.asset_id}</td>
                      <td className="py-3 font-medium">{d.make} {d.model}</td>
                      <td className="py-3 font-mono text-xs text-gray-500">{d.serial_number}</td>
                      <td className="py-3 text-gray-600">{DEVICE_TYPE_LABELS[d.device_type]}</td>
                      <td className="py-3"><Badge className={OUTCOME_COLORS[d.outcome]}>{OUTCOME_LABELS[d.outcome]}</Badge></td>
                      <td className="py-3 text-gray-500">{formatDate(d.date_processed)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
