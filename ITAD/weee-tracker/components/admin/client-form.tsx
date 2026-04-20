'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from '@/components/ui/use-toast'
import type { Client } from '@/types'

interface ClientFormProps {
  client?: Client
}

export function ClientForm({ client }: ClientFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const form = new FormData(e.currentTarget)
    const data = Object.fromEntries(form.entries())

    const res = await fetch(client ? `/api/admin/clients/${client.id}` : '/api/admin/clients', {
      method: client ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (res.ok) {
      const result = await res.json()
      toast({ title: client ? 'Client updated' : 'Client created' })
      router.push(`/admin/clients/${result.id}`)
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
          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label htmlFor="company_name">Company Name *</Label>
              <Input id="company_name" name="company_name" defaultValue={client?.company_name} required className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="contact_name">Contact Name *</Label>
                <Input id="contact_name" name="contact_name" defaultValue={client?.contact_name} required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input id="email" name="email" type="email" defaultValue={client?.email} required className="mt-1" />
              </div>
            </div>
            <div>
              <Label htmlFor="phone">Phone *</Label>
              <Input id="phone" name="phone" defaultValue={client?.phone} required className="mt-1" />
            </div>
            <div>
              <Label htmlFor="address_line1">Address Line 1 *</Label>
              <Input id="address_line1" name="address_line1" defaultValue={client?.address_line1} required className="mt-1" />
            </div>
            <div>
              <Label htmlFor="address_line2">Address Line 2</Label>
              <Input id="address_line2" name="address_line2" defaultValue={client?.address_line2} className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="city">City *</Label>
                <Input id="city" name="city" defaultValue={client?.city} required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="postcode">Postcode *</Label>
                <Input id="postcode" name="postcode" defaultValue={client?.postcode} required className="mt-1" />
              </div>
            </div>
            <div>
              <Label htmlFor="company_reg_number">Company Registration Number</Label>
              <Input id="company_reg_number" name="company_reg_number" defaultValue={client?.company_reg_number} className="mt-1" placeholder="Optional" />
            </div>
            <div>
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" defaultValue={client?.notes} className="mt-1" rows={3} />
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="flex gap-3 mt-6">
        <Button type="submit" disabled={loading}>{loading ? 'Saving...' : client ? 'Update Client' : 'Create Client'}</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  )
}
