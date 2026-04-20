'use client'
import { useState } from 'react'
import { FileText, Download, Loader2 } from 'lucide-react'

interface DownloadButtonProps {
  label: string
  description: string
  href: string
}

export function DownloadButton({ label, description, href }: DownloadButtonProps) {
  const [loading, setLoading] = useState(false)

  async function handleDownload() {
    setLoading(true)
    try {
      const res = await fetch(href)
      if (!res.ok) throw new Error('Failed to generate PDF')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${label.replace(/\s+/g, '-').toLowerCase()}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleDownload}
      disabled={loading}
      className="border rounded-lg p-3 text-left hover:bg-blue-50 hover:border-blue-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <div className="flex items-center gap-2 mb-1">
        {loading ? <Loader2 className="h-4 w-4 text-blue-500 animate-spin" /> : <FileText className="h-4 w-4 text-blue-500" />}
        <span className="text-xs font-medium text-gray-700">{label}</span>
      </div>
      <p className="text-xs text-gray-400">{description}</p>
      {!loading && <div className="flex items-center gap-1 mt-2 text-xs text-blue-500"><Download className="h-3 w-3" />Download PDF</div>}
    </button>
  )
}
