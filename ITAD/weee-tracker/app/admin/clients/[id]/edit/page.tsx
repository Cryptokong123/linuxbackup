import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { ClientForm } from '@/components/admin/client-form'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function EditClientPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: client } = await supabase.from('clients').select('*').eq('id', params.id).single()
  if (!client) notFound()

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Button asChild variant="ghost" size="sm">
          <Link href={`/admin/clients/${params.id}`}><ArrowLeft className="h-4 w-4 mr-1" />Back</Link>
        </Button>
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Edit Client</h1>
      <p className="text-gray-500 text-sm mb-8">{client.company_name}</p>
      <ClientForm client={client} />
    </div>
  )
}
