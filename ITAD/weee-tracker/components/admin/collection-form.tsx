'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from '@/components/ui/use-toast'
import type { Collection } from '@/types'

interface CollectionFormProps {
  clients: { id: string; company_name: string }[]
  collection?: Collection
  defaultClientId?: string
}

export function CollectionForm({ clients, collection, defaultClientId }: CollectionFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [clientId, setClientId] = useState(collection?.client_id || defaultClientId || '')
  const [status, setStatus] = useState(collection?.status || 'pending')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const form = new FormData(e.currentTarget)
    const data = {
      ...Object.fromEntries(form.entries()),
      client_id: clientId,
      status,
    }

    const res = await fetch(collection ? `/api/admin/collections/${collection.id}` : '/api/admin/collections', {
      method: collection ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (res.ok) {
      const result = await res.json()
      toast({ title: collection ? 'Collection updated' : 'Collection created' })
      router.push(`/admin/collections/${result.id}`)
      router.refresh()
    } else {
      const err = await res.json()
      toast({ title: 'Error', description: err.error, variant: 'destructive' })
    }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardContent className="p-6 space-y-4">
          <div>
            <Label>Client *</Label>
            <Select value={clientId} onValueChange={setClientId} required>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select a client" />
              </SelectTrigger>
              <SelectContent>
                {clients.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.company_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="collection_date">Collection Date *</Label>
              <Input id="collection_date" name="collection_date" type="date" defaultValue={collection?.collection_date} required className="mt-1" />
            </div>
            <div>
              <Label htmlFor="collected_by">Collected By *</Label>
              <Input id="collected_by" name="collected_by" defaultValue={collection?.collected_by} required className="mt-1" />
            </div>
          </div>

          <div>
            <Label htmlFor="collection_address">Collection Address *</Label>
            <Input id="collection_address" name="collection_address" defaultValue={collection?.collection_address} required className="mt-1" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="item_count_received">Item Count *</Label>
              <Input id="item_count_received" name="item_count_received" type="number" min="1" defaultValue={collection?.item_count_received} required className="mt-1" />
            </div>
            <div>
              <Label>Status</Label>
              <Select value={status} onValueChange={(v: any) => setStatus(v)}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="complete">Complete</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="collection_condition">Collection Condition *</Label>
            <Input id="collection_condition" name="collection_condition" defaultValue={collection?.collection_condition} placeholder="e.g. Mixed, unchecked / Palletised" required className="mt-1" />
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" defaultValue={collection?.notes} className="mt-1" rows={3} />
          </div>
        </CardContent>
      </Card>
      <div className="flex gap-3 mt-6">
        <Button type="submit" disabled={loading}>{loading ? 'Saving...' : collection ? 'Update Collection' : 'Create Collection'}</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  )
}
