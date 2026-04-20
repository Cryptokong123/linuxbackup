import { createClient } from '@/lib/supabase/server'
import { CollectionForm } from '@/components/admin/collection-form'

export default async function NewCollectionPage({ searchParams }: { searchParams: { client?: string } }) {
  const supabase = createClient()
  const { data: clients } = await supabase
    .from('clients')
    .select('id, company_name')
    .eq('is_active', true)
    .order('company_name')

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">New Collection</h1>
      <p className="text-gray-500 text-sm mb-8">Log a new WEEE collection job</p>
      <CollectionForm clients={clients || []} defaultClientId={searchParams.client} />
    </div>
  )
}
