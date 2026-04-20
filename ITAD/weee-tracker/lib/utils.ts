import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return '—'
  try {
    return format(new Date(date), 'dd/MM/yyyy')
  } catch {
    return '—'
  }
}

export function formatDateTime(date: string | Date | null | undefined): string {
  if (!date) return '—'
  try {
    return format(new Date(date), 'dd/MM/yyyy HH:mm')
  } catch {
    return '—'
  }
}

export function generateWTNRef(year: number, sequence: number): string {
  return `WTN-${year}-${String(sequence).padStart(5, '0')}`
}

export function generateAssetId(year: number, sequence: number): string {
  return `REC-${year}-${String(sequence).padStart(5, '0')}`
}

export function generateCertRef(year: number, sequence: number): string {
  return `CERT-${year}-${String(sequence).padStart(5, '0')}`
}

export const OUTCOME_LABELS: Record<string, string> = {
  reused: 'Reused',
  parts: 'Parts',
  recycled: 'Recycled',
  destroyed: 'Destroyed',
  pending: 'Pending',
}

export const OUTCOME_COLORS: Record<string, string> = {
  reused: 'bg-green-100 text-green-800',
  parts: 'bg-yellow-100 text-yellow-800',
  recycled: 'bg-blue-100 text-blue-800',
  destroyed: 'bg-red-100 text-red-800',
  pending: 'bg-gray-100 text-gray-800',
}

export const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  in_progress: 'bg-blue-100 text-blue-800',
  complete: 'bg-green-100 text-green-800',
}

export const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  complete: 'Complete',
}

export const DEVICE_TYPE_LABELS: Record<string, string> = {
  laptop: 'Laptop',
  desktop: 'Desktop',
  monitor: 'Monitor',
  tablet: 'Tablet',
  server: 'Server',
  other: 'Other',
}
