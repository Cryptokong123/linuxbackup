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
import type { Device } from '@/types'

interface DeviceFormProps {
  collections: { id: string; waste_transfer_note_ref: string; clients?: any }[]
  device?: Device
  defaultCollectionId?: string
}

export function DeviceForm({ collections, device, defaultCollectionId }: DeviceFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [collectionId, setCollectionId] = useState(device?.collection_id || defaultCollectionId || '')
  const [deviceType, setDeviceType] = useState(device?.device_type || 'laptop')
  const [condition, setCondition] = useState(device?.condition_received || 'unknown')
  const [hddPresent, setHddPresent] = useState(device?.hdd_present || 'yes')
  const [hddWiped, setHddWiped] = useState(device?.hdd_wiped || 'na')
  const [outcome, setOutcome] = useState(device?.outcome || 'pending')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const form = new FormData(e.currentTarget)
    const data = {
      ...Object.fromEntries(form.entries()),
      collection_id: collectionId,
      device_type: deviceType,
      condition_received: condition,
      hdd_present: hddPresent,
      hdd_wiped: hddWiped,
      outcome,
    }

    const res = await fetch(device ? `/api/admin/devices/${device.id}` : '/api/admin/devices', {
      method: device ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (res.ok) {
      const result = await res.json()
      toast({ title: device ? 'Device updated' : 'Device added' })
      router.push(`/admin/collections/${result.collection_id}`)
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
            <Label>Collection *</Label>
            <Select value={collectionId} onValueChange={setCollectionId} required>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select a collection" />
              </SelectTrigger>
              <SelectContent>
                {collections.map((c: any) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.waste_transfer_note_ref} — {c.clients?.company_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="make">Make *</Label>
              <Input id="make" name="make" defaultValue={device?.make} placeholder="e.g. Dell, Lenovo, HP" required className="mt-1" />
            </div>
            <div>
              <Label htmlFor="model">Model *</Label>
              <Input id="model" name="model" defaultValue={device?.model} placeholder="e.g. Latitude 5520" required className="mt-1" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="serial_number">Serial Number *</Label>
              <Input id="serial_number" name="serial_number" defaultValue={device?.serial_number} required className="mt-1" />
            </div>
            <div>
              <Label>Device Type *</Label>
              <Select value={deviceType} onValueChange={(v: any) => setDeviceType(v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="laptop">Laptop</SelectItem>
                  <SelectItem value="desktop">Desktop</SelectItem>
                  <SelectItem value="monitor">Monitor</SelectItem>
                  <SelectItem value="tablet">Tablet</SelectItem>
                  <SelectItem value="server">Server</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Condition *</Label>
              <Select value={condition} onValueChange={(v: any) => setCondition(v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="working">Working</SelectItem>
                  <SelectItem value="faulty">Faulty</SelectItem>
                  <SelectItem value="unknown">Unknown</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>HDD Present</Label>
              <Select value={hddPresent} onValueChange={(v: any) => setHddPresent(v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">Yes</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                  <SelectItem value="removed_by_client">Removed by Client</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Drive Wiped</Label>
              <Select value={hddWiped} onValueChange={(v: any) => setHddWiped(v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">Yes</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                  <SelectItem value="na">N/A</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {hddWiped === 'yes' && (
            <div>
              <Label htmlFor="wipe_standard">Wipe Standard</Label>
              <Input id="wipe_standard" name="wipe_standard" defaultValue={device?.wipe_standard} placeholder="e.g. NIST SP 800-88 Rev.1" className="mt-1" />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="date_received">Date Received *</Label>
              <Input id="date_received" name="date_received" type="date" defaultValue={device?.date_received} required className="mt-1" />
            </div>
            <div>
              <Label htmlFor="date_processed">Date Processed</Label>
              <Input id="date_processed" name="date_processed" type="date" defaultValue={device?.date_processed} className="mt-1" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Outcome</Label>
              <Select value={outcome} onValueChange={(v: any) => setOutcome(v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="reused">Reused</SelectItem>
                  <SelectItem value="parts">Parts</SelectItem>
                  <SelectItem value="recycled">Recycled via ATF</SelectItem>
                  <SelectItem value="destroyed">Destroyed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="atf_reference">ATF Reference</Label>
              <Input id="atf_reference" name="atf_reference" defaultValue={device?.atf_reference} placeholder="If sent to ATF" className="mt-1" />
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" defaultValue={device?.notes} className="mt-1" rows={2} />
          </div>

          {/* Future fields placeholder */}
          <div className="border rounded-lg p-4 bg-gray-50">
            <p className="text-xs font-medium text-gray-500 mb-2">Coming Soon — Data Destruction</p>
            <div className="grid grid-cols-2 gap-3 opacity-50 pointer-events-none">
              <div>
                <Label className="text-xs">Drive Shredding Reference</Label>
                <Input disabled placeholder="Future: shredding ref" className="mt-1 text-xs" />
              </div>
              <div>
                <Label className="text-xs">Weight (kg)</Label>
                <Input disabled placeholder="Future: WEEE weight" className="mt-1 text-xs" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="flex gap-3 mt-6">
        <Button type="submit" disabled={loading}>{loading ? 'Saving...' : device ? 'Update Device' : 'Add Device'}</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  )
}
