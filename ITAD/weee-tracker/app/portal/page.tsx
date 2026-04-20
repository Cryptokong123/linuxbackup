import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Monitor, Truck, FileText } from 'lucide-react'
import Link from 'next/link'
import { formatDate, STATUS_COLORS, STATUS_LABELS } from '@/lib/utils'

export default async function PortalDashboard() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: client } = await supabase.from('clients').select('*').eq('auth_user_id', user.id).single()
  if (!client) return <div className="text-center py-20 text-gray-500">Account not linked. Please contact your WEEE provider.</div>

  const [{ count: totalDevices }, { count: totalCollections }, { data: recentCollections }] = await Promise.all([
    supabase.from('devices').select('*', { count: 'exact', head: true }).eq('client_id', client.id),
    supabase.from('collections').select('*', { count: 'exact', head: true }).eq('client_id', client.id),
    supabase.from('collections').select('*').eq('client_id', client.id).order('collection_date', { ascending: false }).limit(3),
  ])

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {client.contact_name}</h1>
        <p className="text-gray-500 text-sm mt-1">{client.company_name} — WEEE disposal portal</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Monitor className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Devices Disposed</p>
              <p className="text-2xl font-bold text-gray-900">{totalDevices ?? 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Truck className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Collections</p>
              <p className="text-2xl font-bold text-gray-900">{totalCollections ?? 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <FileText className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Documents Available</p>
              <p className="text-2xl font-bold text-gray-900">{(totalCollections ?? 0) * 3}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <div className="p-6 flex items-center justify-between border-b">
          <h2 className="font-semibold text-gray-900">Recent Collections</h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/portal/collections">View all</Link>
          </Button>
        </div>
        <CardContent className="p-0">
          {!recentCollections?.length ? (
            <div className="text-center py-8 text-gray-400">
              <Truck className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No collections yet</p>
            </div>
          ) : (
            <div className="divide-y">
              {recentCollections.map((col: any) => (
                <Link key={col.id} href={`/portal/collections/${col.id}`} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div>
                    <p className="font-medium text-sm text-gray-900">{col.waste_transfer_note_ref}</p>
                    <p className="text-xs text-gray-500">{formatDate(col.collection_date)} · {col.item_count_received} items</p>
                  </div>
                  <Badge className={STATUS_COLORS[col.status]}>{STATUS_LABELS[col.status]}</Badge>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
