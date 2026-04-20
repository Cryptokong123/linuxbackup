import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, Monitor } from 'lucide-react'
import Link from 'next/link'
import { formatDate, OUTCOME_COLORS, OUTCOME_LABELS, DEVICE_TYPE_LABELS } from '@/lib/utils'

export default async function DevicesPage() {
  const supabase = createClient()
  const { data: devices } = await supabase
    .from('devices')
    .select('*, clients(company_name), collections(waste_transfer_note_ref)')
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Devices</h1>
          <p className="text-gray-500 text-sm mt-1">{devices?.length ?? 0} devices shown</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/admin/devices/new"><Plus className="h-4 w-4 mr-1" />Single Device</Link>
          </Button>
          <Button asChild>
            <Link href="/admin/devices/bulk"><Plus className="h-4 w-4 mr-1" />Bulk Add (Spreadsheet)</Link>
          </Button>
        </div>
      </div>

      {!devices?.length ? (
        <div className="text-center py-20 text-gray-400">
          <Monitor className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No devices logged yet</p>
          <p className="text-sm mt-1">Devices are added through a collection</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border overflow-hidden overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Asset ID</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Make / Model</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Serial</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Type</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Client</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Outcome</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Received</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {devices.map((device: any) => (
                <tr key={device.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs">{device.asset_id}</td>
                  <td className="px-4 py-3 font-medium">{device.make} {device.model}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{device.serial_number}</td>
                  <td className="px-4 py-3 text-gray-600">{DEVICE_TYPE_LABELS[device.device_type]}</td>
                  <td className="px-4 py-3 text-gray-600">{device.clients?.company_name}</td>
                  <td className="px-4 py-3"><Badge className={OUTCOME_COLORS[device.outcome]}>{OUTCOME_LABELS[device.outcome]}</Badge></td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(device.date_received)}</td>
                  <td className="px-4 py-3 text-right">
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
    </div>
  )
}
