'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from '@/components/ui/use-toast'
import type { CompanySettings } from '@/types'

export function SettingsForm({ settings }: { settings?: CompanySettings | null }) {
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const form = new FormData(e.currentTarget)
    const data = Object.fromEntries(form.entries())

    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (res.ok) {
      toast({ title: 'Settings saved' })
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
            <Label htmlFor="company_name">Company Name *</Label>
            <Input id="company_name" name="company_name" defaultValue={settings?.company_name} required className="mt-1" />
          </div>
          <div>
            <Label htmlFor="address_line1">Address Line 1 *</Label>
            <Input id="address_line1" name="address_line1" defaultValue={settings?.address_line1} required className="mt-1" />
          </div>
          <div>
            <Label htmlFor="address_line2">Address Line 2</Label>
            <Input id="address_line2" name="address_line2" defaultValue={settings?.address_line2} className="mt-1" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="city">City *</Label>
              <Input id="city" name="city" defaultValue={settings?.city} required className="mt-1" />
            </div>
            <div>
              <Label htmlFor="postcode">Postcode *</Label>
              <Input id="postcode" name="postcode" defaultValue={settings?.postcode} required className="mt-1" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="phone">Phone *</Label>
              <Input id="phone" name="phone" defaultValue={settings?.phone} required className="mt-1" />
            </div>
            <div>
              <Label htmlFor="email">Email *</Label>
              <Input id="email" name="email" type="email" defaultValue={settings?.email} required className="mt-1" />
            </div>
          </div>
          <div>
            <Label htmlFor="waste_carrier_reg">Waste Carrier Registration Number *</Label>
            <Input id="waste_carrier_reg" name="waste_carrier_reg" defaultValue={settings?.waste_carrier_reg} placeholder="e.g. CBDU000000" required className="mt-1" />
            <p className="text-xs text-gray-500 mt-1">This appears on all legal documents. Register at gov.uk if you don't have one yet.</p>
          </div>
        </CardContent>
      </Card>
      <Button type="submit" disabled={loading} className="mt-6">{loading ? 'Saving...' : 'Save Settings'}</Button>
    </form>
  )
}
