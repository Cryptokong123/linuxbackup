import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDate, STATUS_COLORS, STATUS_LABELS, OUTCOME_COLORS, OUTCOME_LABELS, DEVICE_TYPE_LABELS } from '@/lib/utils'
import Link from 'next/link'
import { ArrowLeft, Plus, FileText, Monitor } from 'lucide-react'

export default async function CollectionDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  const [{ data: collection }, { data: devices }] = await Promise.all([
    supabase.from('collections').select('*, clients(*)').eq('id', params.id).single(),
    supabase.from('devices').select('*').eq('collection_id', params.id).order('asset_id'),
  ])

  if (!collection) notFound()

  return (
    <div className="p-8">
      <div className="flex items-center gap-4 mb-8">
        <Button asChild variant="ghost" size="sm">
          <Link href="/admin/collections"><ArrowLeft className="h-4 w-4 mr-1" />Back</Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{collection.waste_transfer_note_ref}</h1>
            <Badge className={STATUS_COLORS[collection.status]}>{STATUS_LABELS[collection.status]}</Badge>
          </div>
          <p className="text-gray-500 text-sm mt-1">{collection.clients?.company_name}</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href={`/admin/documents?collection=${params.id}`}><FileText className="h-4 w-4 mr-1" />Documents</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={`/admin/devices/new?collection=${params.id}`}><Plus className="h-4 w-4 mr-1" />Single Device</Link>
          </Button>
          <Button asChild size="sm">
            <Link href={`/admin/devices/bulk?collection=${params.id}`}><Plus className="h-4 w-4 mr-1" />Bulk Add</Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Collection Details</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Collection Date</p>
                <p className="font-medium">{formatDate(collection.collection_date)}</p>
              </div>
              <div>
                <p className="text-gray-500">Collected By</p>
                <p className="font-medium">{collection.collected_by}</p>
              </div>
              <div>
                <p className="text-gray-500">Collection Address</p>
                <p className="font-medium">{collection.collection_address}</p>
              </div>
              <div>
                <p className="text-gray-500">Items Received</p>
                <p className="font-medium">{collection.item_count_received}</p>
              </div>
              <div>
                <p className="text-gray-500">Condition</p>
                <p className="font-medium">{collection.collection_condition}</p>
              </div>
              <div>
                <p className="text-gray-500">WTN Reference</p>
                <p className="font-mono text-xs font-medium">{collection.waste_transfer_note_ref}</p>
              </div>
            </div>
            {collection.notes && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-gray-500 text-sm">Notes</p>
                <p className="text-sm mt-1">{collection.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Device Summary</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Total Devices</span>
              <span className="font-semibold">{devices?.length ?? 0}</span>
            </div>
            {['reused', 'recycled', 'parts', 'destroyed', 'pending'].map(outcome => {
              const count = devices?.filter((d: any) => d.outcome === outcome).length ?? 0
              if (!count) return null
              return (
                <div key={outcome} className="flex justify-between">
                  <Badge className={OUTCOME_COLORS[outcome]}>{OUTCOME_LABELS[outcome]}</Badge>
                  <span className="font-semibold">{count}</span>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>

      {/* Devices Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Devices ({devices?.length ?? 0})</CardTitle>
          <Button asChild size="sm">
            <Link href={`/admin/devices/new?collection=${params.id}`}><Plus className="h-4 w-4 mr-1" />Add Device</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {!devices?.length ? (
            <div className="text-center py-8 text-gray-400">
              <Monitor className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No devices logged yet — add your first device</p>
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
                    <th className="text-left py-2 font-medium text-gray-500">Condition</th>
                    <th className="text-left py-2 font-medium text-gray-500">Outcome</th>
                    <th className="text-left py-2 font-medium text-gray-500">Processed</th>
                    <th className="py-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {devices.map((device: any) => (
                    <tr key={device.id} className="hover:bg-gray-50">
                      <td className="py-3 font-mono text-xs">{device.asset_id}</td>
                      <td className="py-3 font-medium">{device.make} {device.model}</td>
                      <td className="py-3 font-mono text-xs text-gray-500">{device.serial_number}</td>
                      <td className="py-3 text-gray-600">{DEVICE_TYPE_LABELS[device.device_type]}</td>
                      <td className="py-3 text-gray-600 capitalize">{device.condition_received}</td>
                      <td className="py-3"><Badge className={OUTCOME_COLORS[device.outcome]}>{OUTCOME_LABELS[device.outcome]}</Badge></td>
                      <td className="py-3 text-gray-500">{formatDate(device.date_processed)}</td>
                      <td className="py-3 text-right">
                        <Button asChild variant="ghost" size="sm">
                          <Link href={`/admin/devices/${device.id}`}>Edit</Link>
                        </Button>
                      </td>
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
