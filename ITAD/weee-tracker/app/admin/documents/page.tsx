import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FileText, Download } from 'lucide-react'
import { formatDate, STATUS_COLORS, STATUS_LABELS } from '@/lib/utils'
import { DownloadButton } from '@/components/admin/download-button'

export default async function DocumentsPage({ searchParams }: { searchParams: { collection?: string } }) {
  const supabase = createClient()
  const { data: collections } = await supabase
    .from('collections')
    .select('*, clients(company_name)')
    .order('collection_date', { ascending: false })

  const selectedCollection = searchParams.collection
    ? collections?.find((c: any) => c.id === searchParams.collection)
    : null

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
        <p className="text-gray-500 text-sm mt-1">Generate and download compliance documents</p>
      </div>

      {!collections?.length ? (
        <div className="text-center py-20 text-gray-400">
          <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No collections yet</p>
          <p className="text-sm mt-1">Documents are generated per collection</p>
        </div>
      ) : (
        <div className="space-y-4">
          {collections.map((col: any) => (
            <Card key={col.id} className={selectedCollection?.id === col.id ? 'ring-2 ring-blue-500' : ''}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-mono">{col.waste_transfer_note_ref}</CardTitle>
                    <p className="text-sm text-gray-500 mt-0.5">{col.clients?.company_name} · {formatDate(col.collection_date)}</p>
                  </div>
                  <Badge className={STATUS_COLORS[col.status]}>{STATUS_LABELS[col.status]}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <DownloadButton
                    label="Waste Transfer Note"
                    description="Legal WTN document"
                    href={`/api/pdf/wtn/${col.id}`}
                  />
                  <DownloadButton
                    label="WEEE Disposal Certificate"
                    description="Full collection certificate"
                    href={`/api/pdf/disposal/${col.id}`}
                  />
                  <DownloadButton
                    label="Asset Audit Report"
                    description="Detailed device list"
                    href={`/api/pdf/audit/${col.id}`}
                  />
                  <div className="border rounded-lg p-3 bg-gray-50 opacity-60">
                    <div className="flex items-center gap-2 mb-1">
                      <FileText className="h-4 w-4 text-gray-400" />
                      <span className="text-xs font-medium text-gray-500">Data Destruction Cert</span>
                    </div>
                    <p className="text-xs text-gray-400">Coming soon — requires certification</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
