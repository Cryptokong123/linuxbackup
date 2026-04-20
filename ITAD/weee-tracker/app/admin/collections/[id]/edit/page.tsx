import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { CollectionForm } from '@/components/admin/collection-form'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function EditCollectionPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const [{ data: collection }, { data: clients }] = await Promise.all([
    supabase.from('collections').select('*').eq('id', params.id).single(),
    supabase.from('clients').select('id, company_name').eq('is_active', true).order('company_name'),
  ])
  if (!collection) notFound()

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Button asChild variant="ghost" size="sm">
          <Link href={`/admin/collections/${params.id}`}><ArrowLeft className="h-4 w-4 mr-1" />Back</Link>
        </Button>
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Edit Collection</h1>
      <p className="text-gray-500 text-sm mb-8 font-mono">{collection.waste_transfer_note_ref}</p>
      <CollectionForm clients={clients || []} collection={collection} />
    </div>
  )
}
