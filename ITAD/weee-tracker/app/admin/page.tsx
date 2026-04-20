import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Monitor, Users, Truck, Clock, TrendingUp, Plus } from 'lucide-react'
import Link from 'next/link'
import { formatDate, OUTCOME_COLORS, OUTCOME_LABELS, STATUS_COLORS, STATUS_LABELS } from '@/lib/utils'

export default async function AdminDashboard() {
  const supabase = createClient()
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
  const startOfYear = new Date(now.getFullYear(), 0, 1).toISOString()

  const [
    { count: devicesThisMonth },
    { count: devicesThisYear },
    { count: totalClients },
    { count: pendingCollections },
    { data: recentCollections },
    { data: outcomeData },
  ] = await Promise.all([
    supabase.from('devices').select('*', { count: 'exact', head: true }).gte('created_at', startOfMonth),
    supabase.from('devices').select('*', { count: 'exact', head: true }).gte('created_at', startOfYear),
    supabase.from('clients').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('collections').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('collections').select('*, clients(company_name)').order('created_at', { ascending: false }).limit(5),
    supabase.from('devices').select('outcome'),
  ])

  const outcomeCounts = (outcomeData || []).reduce((acc: Record<string, number>, d) => {
    acc[d.outcome] = (acc[d.outcome] || 0) + 1
    return acc
  }, {})

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Overview of your WEEE disposal operations</p>
        </div>
        <div className="flex gap-3">
          <Button asChild size="sm">
            <Link href="/admin/collections/new"><Plus className="h-4 w-4 mr-1" />New Collection</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/admin/clients/new"><Plus className="h-4 w-4 mr-1" />Add Client</Link>
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Devices This Month</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{devicesThisMonth ?? 0}</p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Monitor className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Devices This Year</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{devicesThisYear ?? 0}</p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Clients</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{totalClients ?? 0}</p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending Collections</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{pendingCollections ?? 0}</p>
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Collections */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Recent Collections</CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link href="/admin/collections">View all</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {!recentCollections?.length ? (
                <div className="text-center py-8 text-gray-400">
                  <Truck className="h-10 w-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No collections yet — log your first collection</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentCollections.map((col: any) => (
                    <Link key={col.id} href={`/admin/collections/${col.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                      <div>
                        <p className="font-medium text-sm text-gray-900">{col.clients?.company_name}</p>
                        <p className="text-xs text-gray-500">{col.waste_transfer_note_ref} · {formatDate(col.collection_date)}</p>
                      </div>
                      <Badge className={STATUS_COLORS[col.status]}>{STATUS_LABELS[col.status]}</Badge>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Outcome Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Device Outcomes</CardTitle>
          </CardHeader>
          <CardContent>
            {Object.keys(outcomeCounts).length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Monitor className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No devices logged yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {Object.entries(outcomeCounts).map(([outcome, count]) => (
                  <div key={outcome} className="flex items-center justify-between">
                    <Badge className={OUTCOME_COLORS[outcome]}>{OUTCOME_LABELS[outcome] || outcome}</Badge>
                    <span className="font-semibold text-gray-900">{count as number}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
