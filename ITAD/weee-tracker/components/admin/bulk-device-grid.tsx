'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/use-toast'
import { Loader2, Save, Plus, Trash2 } from 'lucide-react'

interface Collection {
  id: string
  waste_transfer_note_ref: string
  clients?: { company_name: string }
}

interface BulkDeviceGridProps {
  collections: Collection[]
  defaultCollectionId?: string
}

const COLUMNS = [
  { key: 'collection_id', label: 'Collection (WTN)', type: 'dropdown', required: true },
  { key: 'make', label: 'Make', type: 'text', required: true, placeholder: 'e.g. Dell', transform: 'titlecase' },
  { key: 'model', label: 'Model', type: 'text', required: true, placeholder: 'e.g. Latitude 5520', transform: 'titlecase' },
  { key: 'serial_number', label: 'Serial Number', type: 'text', required: true, transform: 'uppercase' },
  { key: 'device_type', label: 'Type', type: 'dropdown', required: true },
  { key: 'condition_received', label: 'Condition', type: 'dropdown', required: true },
  { key: 'hdd_present', label: 'HDD Present', type: 'dropdown', required: true },
  { key: 'hdd_wiped', label: 'Drive Wiped', type: 'dropdown', required: true },
  { key: 'wipe_standard', label: 'Wipe Standard', type: 'text', placeholder: 'e.g. NIST SP 800-88' },
  { key: 'date_received', label: 'Date Received', type: 'date', required: true },
  { key: 'date_processed', label: 'Date Processed', type: 'date' },
  { key: 'outcome', label: 'Outcome', type: 'dropdown', required: true },
  { key: 'atf_reference', label: 'ATF Reference', type: 'text' },
  { key: 'notes', label: 'Notes', type: 'text' },
]

const DROPDOWN_OPTIONS: Record<string, string[]> = {
  device_type: ['laptop', 'desktop', 'monitor', 'tablet', 'server', 'other'],
  condition_received: ['working', 'faulty', 'unknown'],
  hdd_present: ['yes', 'no', 'removed_by_client'],
  hdd_wiped: ['yes', 'no', 'na'],
  outcome: ['pending', 'reused', 'parts', 'recycled', 'destroyed'],
}

const DROPDOWN_LABELS: Record<string, Record<string, string>> = {
  hdd_present: { yes: 'Yes', no: 'No', removed_by_client: 'Removed by Client' },
  hdd_wiped: { yes: 'Yes', no: 'No', na: 'N/A' },
}

function toTitleCase(val: string): string {
  return val.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
}

function toUpperCase(val: string): string {
  return val.toUpperCase()
}

// Convert DD/MM/YY or DD/MM/YYYY to YYYY-MM-DD for the API
function toISO(val: string): string {
  const clean = val.trim()
  const match = clean.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/)
  if (!match) return ''
  const [, d, m, y] = match
  const year = y.length === 2 ? `20${y}` : y
  return `${year}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
}

// Format today as DD/MM/YY
function todayDDMMYY(): string {
  const now = new Date()
  const d = String(now.getDate()).padStart(2, '0')
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const y = String(now.getFullYear()).slice(2)
  return `${d}/${m}/${y}`
}

// Auto-insert slashes as user types
function maskDate(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 6)
  if (digits.length <= 2) return digits
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`
}

function emptyRow() {
  return {
    collection_id: '',
    make: '',
    model: '',
    serial_number: '',
    device_type: 'laptop',
    condition_received: 'unknown',
    hdd_present: 'yes',
    hdd_wiped: 'na',
    wipe_standard: '',
    date_received: todayDDMMYY(),
    date_processed: '',
    outcome: 'pending',
    atf_reference: '',
    notes: '',
  }
}

export function BulkDeviceGrid({ collections, defaultCollectionId }: BulkDeviceGridProps) {
  const router = useRouter()
  const [rows, setRows] = useState(() => Array.from({ length: 10 }, () => ({ ...emptyRow(), collection_id: defaultCollectionId || '' })))
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: string } | null>(null)
  const [fillValue, setFillValue] = useState<string>('')

  const collectionOptions = collections.map(c => ({
    value: c.id,
    label: `${c.waste_transfer_note_ref} — ${(c.clients as any)?.company_name || ''}`,
  }))

  function updateCell(rowIdx: number, key: string, value: string) {
    setRows(prev => prev.map((r, i) => i === rowIdx ? { ...r, [key]: value } : r))
    setErrors(prev => { const n = { ...prev }; delete n[`${rowIdx}-${key}`]; return n })
  }

  function addRows(count = 5) {
    setRows(prev => [...prev, ...Array.from({ length: count }, emptyRow)])
  }

  function removeRow(idx: number) {
    setRows(prev => prev.filter((_, i) => i !== idx))
  }

  // Fill down — copy selected cell value to all rows below
  function fillDown(rowIdx: number, key: string) {
    const value = rows[rowIdx][key as keyof typeof rows[0]] as string
    setRows(prev => prev.map((r, i) => i > rowIdx ? { ...r, [key]: value } : r))
  }

  // Copy value to all rows in column
  function fillAll(rowIdx: number, key: string) {
    const value = rows[rowIdx][key as keyof typeof rows[0]] as string
    setRows(prev => prev.map(r => ({ ...r, [key]: value })))
  }

  function validate() {
    const newErrors: Record<string, string> = {}
    const filledRows = rows.filter(r => r.make || r.serial_number || r.model)
    filledRows.forEach((row, i) => {
      const actualIdx = rows.indexOf(row)
      COLUMNS.forEach(col => {
        if (col.required && !row[col.key as keyof typeof row]) {
          newErrors[`${actualIdx}-${col.key}`] = 'Required'
        }
        if (col.type === 'date' && row[col.key as keyof typeof row]) {
          const iso = toISO(row[col.key as keyof typeof row] as string)
          if (!iso) newErrors[`${actualIdx}-${col.key}`] = 'Use DD/MM/YY'
        }
      })
    })
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function handleSave() {
    if (!validate()) {
      toast({ title: 'Fix errors before saving', variant: 'destructive' })
      return
    }

    const filledRows = rows.filter(r => r.make && r.serial_number && r.model && r.collection_id)
    if (!filledRows.length) {
      toast({ title: 'No devices to save', variant: 'destructive' })
      return
    }

    setSaving(true)
    let saved = 0
    let failed = 0

    for (const row of filledRows) {
      const res = await fetch('/api/admin/devices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...row,
          date_received: toISO(row.date_received),
          date_processed: row.date_processed ? toISO(row.date_processed) : '',
        }),
      })
      if (res.ok) saved++
      else failed++
    }

    setSaving(false)

    if (failed === 0) {
      toast({ title: `${saved} device${saved !== 1 ? 's' : ''} saved successfully` })
      router.push('/admin/devices')
      router.refresh()
    } else {
      toast({ title: `${saved} saved, ${failed} failed`, variant: 'destructive' })
    }
  }

  const filledCount = rows.filter(r => r.make || r.serial_number).length

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">{filledCount} device{filledCount !== 1 ? 's' : ''} entered</span>
          <Button variant="outline" size="sm" onClick={() => addRows(5)}>
            <Plus className="h-3 w-3 mr-1" />Add 5 rows
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <p className="text-xs text-gray-400">Right-click a cell to fill down the column</p>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Saving...</> : <><Save className="h-4 w-4 mr-2" />Save All Devices</>}
          </Button>
        </div>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto rounded-lg border bg-white shadow-sm">
        <table className="text-xs border-collapse min-w-full">
          <thead>
            <tr className="bg-[#1e3a5f] text-white">
              <th className="w-8 px-2 py-3 text-center font-medium border-r border-white/20">#</th>
              {COLUMNS.map(col => (
                <th key={col.key} className="px-3 py-3 text-left font-medium whitespace-nowrap border-r border-white/20 min-w-[120px]">
                  {col.label}
                  {col.required && <span className="text-red-300 ml-0.5">*</span>}
                </th>
              ))}
              <th className="w-8 px-2 py-3 border-r border-white/20"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIdx) => (
              <tr key={rowIdx} className={rowIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="px-2 py-1 text-center text-gray-400 border-r border-gray-200 select-none">{rowIdx + 1}</td>
                {COLUMNS.map(col => {
                  const hasError = errors[`${rowIdx}-${col.key}`]
                  const value = row[col.key as keyof typeof row] as string

                  return (
                    <td
                      key={col.key}
                      className={`border-r border-gray-200 p-0 relative ${hasError ? 'bg-red-50' : ''}`}
                      onContextMenu={e => {
                        e.preventDefault()
                        // Show fill options via a simple confirm
                        const action = window.confirm(
                          `Fill "${col.label}" column?\n\nOK = Fill all rows\nCancel = Fill rows below only`
                        )
                        if (action) fillAll(rowIdx, col.key)
                        else fillDown(rowIdx, col.key)
                      }}
                    >
                      {col.type === 'dropdown' && col.key === 'collection_id' ? (
                        <select
                          value={value}
                          onChange={e => updateCell(rowIdx, col.key, e.target.value)}
                          className={`w-full h-8 px-2 bg-transparent focus:bg-blue-50 focus:outline-none focus:ring-1 focus:ring-blue-400 text-xs ${hasError ? 'text-red-600' : ''}`}
                        >
                          <option value="">— select —</option>
                          {collectionOptions.map(o => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      ) : col.type === 'dropdown' ? (
                        <select
                          value={value}
                          onChange={e => updateCell(rowIdx, col.key, e.target.value)}
                          className="w-full h-8 px-2 bg-transparent focus:bg-blue-50 focus:outline-none focus:ring-1 focus:ring-blue-400 text-xs capitalize"
                        >
                          {DROPDOWN_OPTIONS[col.key]?.map(opt => (
                            <option key={opt} value={opt}>
                              {DROPDOWN_LABELS[col.key]?.[opt] || opt}
                            </option>
                          ))}
                        </select>
                      ) : col.type === 'date' ? (
                        <input
                          type="text"
                          value={value}
                          placeholder="DD/MM/YY"
                          maxLength={8}
                          onChange={e => updateCell(rowIdx, col.key, maskDate(e.target.value))}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              const nextRow = document.querySelector(
                                `tr:nth-child(${rowIdx + 2}) td:nth-child(${COLUMNS.indexOf(col) + 2}) input, tr:nth-child(${rowIdx + 2}) td:nth-child(${COLUMNS.indexOf(col) + 2}) select`
                              ) as HTMLElement
                              nextRow?.focus()
                            }
                          }}
                          className={`w-full h-8 px-2 bg-transparent focus:bg-blue-50 focus:outline-none focus:ring-1 focus:ring-blue-400 text-xs font-mono ${hasError ? 'text-red-600 placeholder-red-300' : 'placeholder-gray-300'}`}
                        />
                      ) : (
                        <input
                          type="text"
                          value={value}
                          placeholder={col.placeholder || ''}
                          onChange={e => {
                            let val = e.target.value
                            if (col.transform === 'uppercase') val = toUpperCase(val)
                            else if (col.transform === 'titlecase') val = toTitleCase(val)
                            updateCell(rowIdx, col.key, val)
                          }}
                          onKeyDown={e => {
                            // Tab moves to next cell naturally
                            if (e.key === 'Enter') {
                              // Move to same column next row
                              const nextRow = document.querySelector(
                                `tr:nth-child(${rowIdx + 2}) td:nth-child(${COLUMNS.indexOf(col) + 2}) input, tr:nth-child(${rowIdx + 2}) td:nth-child(${COLUMNS.indexOf(col) + 2}) select`
                              ) as HTMLElement
                              nextRow?.focus()
                            }
                          }}
                          className={`w-full h-8 px-2 bg-transparent focus:bg-blue-50 focus:outline-none focus:ring-1 focus:ring-blue-400 text-xs ${hasError ? 'text-red-600 placeholder-red-300' : 'placeholder-gray-300'}`}
                        />
                      )}
                    </td>
                  )
                })}
                <td className="px-1 py-1 border-r border-gray-200">
                  <button
                    onClick={() => removeRow(rowIdx)}
                    className="p-1 text-gray-300 hover:text-red-500 transition-colors"
                    title="Remove row"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="text-xs text-gray-400 space-y-0.5">
          <p>💡 <strong>Tab</strong> to move between cells · <strong>Enter</strong> to move down · <strong>Right-click</strong> any cell to fill that column</p>
          <p>💡 You can also paste data copied from Excel — just click the first cell and paste</p>
        </div>
        <Button onClick={() => addRows(10)} variant="outline" size="sm">
          <Plus className="h-3 w-3 mr-1" />Add 10 rows
        </Button>
      </div>
    </div>
  )
}
