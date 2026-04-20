import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FileText } from 'lucide-react'
import { formatDate, STATUS_COLORS, STATUS_LABELS } from '@/lib/utils'
import { DownloadButton } from '@/components/admin/download-button'

export default async function PortalDocumentsPage() {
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
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Documents</h1>

      {!collections?.length ? (
        <div className="text-center py-20 text-gray-400">
          <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No documents yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {collections.map((col: any) => (
            <Card key={col.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-mono">{col.waste_transfer_note_ref}</CardTitle>
                    <p className="text-sm text-gray-500 mt-0.5">{formatDate(col.collection_date)} · {col.item_count_received} items</p>
                  </div>
                  <Badge className={STATUS_COLORS[col.status]}>{STATUS_LABELS[col.status]}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <DownloadButton label="WEEE Disposal Certificate" description="Official disposal certificate" href={`/api/pdf/disposal/${col.id}`} />
                  <DownloadButton label="Asset Audit Report" description="Full device list" href={`/api/pdf/audit/${col.id}`} />
                  <DownloadButton label="Waste Transfer Note" description="Legal WTN document" href={`/api/pdf/wtn/${col.id}`} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
