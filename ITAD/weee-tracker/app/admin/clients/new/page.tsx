import { ClientForm } from '@/components/admin/client-form'

export default function NewClientPage() {
  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Add New Client</h1>
      <p className="text-gray-500 text-sm mb-8">Create a client profile for a new business</p>
      <ClientForm />
    </div>
  )
}
