import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDate, STATUS_COLORS, STATUS_LABELS } from '@/lib/utils'
import Link from 'next/link'
import { ArrowLeft, Building2, Mail, Phone, MapPin, Truck } from 'lucide-react'

export default async function ClientDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  const [{ data: client }, { data: collections }] = await Promise.all([
    supabase.from('clients').select('*').eq('id', params.id).single(),
    supabase.from('collections').select('*, devices(count)').eq('client_id', params.id).order('collection_date', { ascending: false }),
  ])

  if (!client) notFound()

  return (
    <div className="p-8">
      <div className="flex items-center gap-4 mb-8">
        <Button asChild variant="ghost" size="sm">
          <Link href="/admin/clients"><ArrowLeft className="h-4 w-4 mr-1" />Back</Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{client.company_name}</h1>
            <Badge className={client.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}>
              {client.is_active ? 'Active' : 'Archived'}
            </Badge>
          </div>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href={`/admin/clients/${params.id}/edit`}>Edit Client</Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Client Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-2">
                <Building2 className="h-4 w-4 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Contact Name</p>
                  <p className="text-sm font-medium">{client.contact_name}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Mail className="h-4 w-4 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="text-sm font-medium">{client.email}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="h-4 w-4 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="text-sm font-medium">{client.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">Address</p>
                  <p className="text-sm font-medium">
                    {client.address_line1}{client.address_line2 ? `, ${client.address_line2}` : ''}, {client.city}, {client.postcode}
                  </p>
                </div>
              </div>
            </div>
            {client.company_reg_number && (
              <div>
                <p className="text-xs text-gray-500">Company Registration</p>
                <p className="text-sm font-medium">{client.company_reg_number}</p>
              </div>
            )}
            {client.notes && (
              <div>
                <p className="text-xs text-gray-500">Notes</p>
                <p className="text-sm text-gray-700">{client.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Summary</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Total Collections</span>
              <span className="font-semibold">{collections?.length ?? 0}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Client Since</span>
              <span className="font-semibold">{formatDate(client.created_at)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Collections */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Collections</CardTitle>
          <Button asChild size="sm">
            <Link href={`/admin/collections/new?client=${params.id}`}><Truck className="h-4 w-4 mr-1" />New Collection</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {!collections?.length ? (
            <div className="text-center py-8 text-gray-400">
              <Truck className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No collections yet for this client</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b">
                <tr>
                  <th className="text-left py-2 font-medium text-gray-500">WTN Reference</th>
                  <th className="text-left py-2 font-medium text-gray-500">Date</th>
                  <th className="text-left py-2 font-medium text-gray-500">Items</th>
                  <th className="text-left py-2 font-medium text-gray-500">Status</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {collections.map((col: any) => (
                  <tr key={col.id} className="hover:bg-gray-50">
                    <td className="py-3 font-mono text-xs">{col.waste_transfer_note_ref}</td>
                    <td className="py-3">{formatDate(col.collection_date)}</td>
                    <td className="py-3">{col.item_count_received}</td>
                    <td className="py-3"><Badge className={STATUS_COLORS[col.status]}>{STATUS_LABELS[col.status]}</Badge></td>
                    <td className="py-3 text-right">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/admin/collections/${col.id}`}>View</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
