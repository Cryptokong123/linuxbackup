import React from 'react'
import { Document, Page, Text, View, StyleSheet, Line, Svg } from '@react-pdf/renderer'
import { formatDate } from '@/lib/utils'
import type { Collection, Device, CompanySettings } from '@/types'

// ─── Shared design tokens ────────────────────────────────────────────────────
const NAVY = '#0f2035'
const NAVY_MID = '#1e3a5f'
const ACCENT = '#2563eb'
const GREEN = '#16a34a'
const LIGHT = '#f8fafc'
const BORDER = '#e2e8f0'
const MUTED = '#64748b'
const WHITE = '#ffffff'

const base = StyleSheet.create({
  page: { fontFamily: 'Helvetica', fontSize: 9, color: '#1e293b', backgroundColor: WHITE },
  // Header bar
  headerBar: { backgroundColor: NAVY, paddingHorizontal: 36, paddingVertical: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  companyName: { fontSize: 18, fontFamily: 'Helvetica-Bold', color: WHITE, letterSpacing: 0.5 },
  companyDetail: { fontSize: 8, color: '#94a3b8', marginTop: 2, lineHeight: 1.5 },
  docTitleBlock: { alignItems: 'flex-end' },
  docTitle: { fontSize: 13, fontFamily: 'Helvetica-Bold', color: WHITE, textTransform: 'uppercase', letterSpacing: 1 },
  docSubtitle: { fontSize: 8, color: '#94a3b8', marginTop: 3 },
  // Reference pill
  refPill: { backgroundColor: ACCENT, borderRadius: 4, paddingHorizontal: 10, paddingVertical: 5, marginTop: 6, alignItems: 'flex-end' },
  refLabel: { fontSize: 7, color: '#bfdbfe', textTransform: 'uppercase', letterSpacing: 0.5 },
  refValue: { fontSize: 11, fontFamily: 'Helvetica-Bold', color: WHITE, marginTop: 1 },
  // Body
  body: { paddingHorizontal: 36, paddingTop: 24, paddingBottom: 60 },
  // Info grid
  infoRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  infoBox: { flex: 1, borderWidth: 1, borderColor: BORDER, borderRadius: 6, padding: 12, backgroundColor: LIGHT },
  infoBoxTitle: { fontSize: 7, fontFamily: 'Helvetica-Bold', color: ACCENT, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: BORDER },
  infoLabel: { fontSize: 7, color: MUTED, marginTop: 5, textTransform: 'uppercase', letterSpacing: 0.3 },
  infoValue: { fontSize: 9, color: '#0f172a', marginTop: 1, fontFamily: 'Helvetica-Bold' },
  infoValueNormal: { fontSize: 9, color: '#0f172a', marginTop: 1 },
  // Section heading
  sectionHeading: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: NAVY_MID, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8, marginTop: 4 },
  // Table
  tableHeader: { flexDirection: 'row', backgroundColor: NAVY_MID, borderRadius: 4, paddingVertical: 7, paddingHorizontal: 8 },
  tableHeaderCell: { fontSize: 7, fontFamily: 'Helvetica-Bold', color: WHITE, textTransform: 'uppercase', letterSpacing: 0.4 },
  tableRow: { flexDirection: 'row', paddingVertical: 6, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  tableRowAlt: { flexDirection: 'row', paddingVertical: 6, paddingHorizontal: 8, backgroundColor: '#f8fafc', borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  tableCell: { fontSize: 8, color: '#334155' },
  tableCellBold: { fontSize: 8, color: '#0f172a', fontFamily: 'Helvetica-Bold' },
  // Summary bar
  summaryBar: { flexDirection: 'row', backgroundColor: NAVY, borderRadius: 6, padding: 14, marginTop: 16, justifyContent: 'space-around' },
  summaryItem: { alignItems: 'center' },
  summaryValue: { fontSize: 20, fontFamily: 'Helvetica-Bold', color: WHITE },
  summaryLabel: { fontSize: 7, color: '#94a3b8', marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  // Outcome badge colours (inline)
  badgeReused: { backgroundColor: '#dcfce7', color: '#15803d', borderRadius: 3, paddingHorizontal: 5, paddingVertical: 1, fontSize: 7 },
  badgeRecycled: { backgroundColor: '#dbeafe', color: '#1d4ed8', borderRadius: 3, paddingHorizontal: 5, paddingVertical: 1, fontSize: 7 },
  badgeParts: { backgroundColor: '#fef9c3', color: '#a16207', borderRadius: 3, paddingHorizontal: 5, paddingVertical: 1, fontSize: 7 },
  badgeDestroyed: { backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: 3, paddingHorizontal: 5, paddingVertical: 1, fontSize: 7 },
  badgePending: { backgroundColor: '#f1f5f9', color: '#475569', borderRadius: 3, paddingHorizontal: 5, paddingVertical: 1, fontSize: 7 },
  // Footer
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: NAVY, paddingHorizontal: 36, paddingVertical: 10 },
  footerText: { fontSize: 6.5, color: '#64748b', textAlign: 'center', lineHeight: 1.5 },
  footerPage: { fontSize: 7, color: '#94a3b8', textAlign: 'right', marginTop: 3 },
  // Signature block
  sigBlock: { borderWidth: 1, borderColor: BORDER, borderRadius: 6, padding: 14, marginTop: 16, flexDirection: 'row', gap: 20 },
  sigLine: { flex: 1, borderBottomWidth: 1, borderBottomColor: '#cbd5e1', paddingBottom: 16, marginBottom: 4 },
  sigLabel: { fontSize: 7, color: MUTED, textTransform: 'uppercase', letterSpacing: 0.3 },
})

function outcomeStyle(outcome: string) {
  const map: Record<string, object> = {
    reused: base.badgeReused, recycled: base.badgeRecycled,
    parts: base.badgeParts, destroyed: base.badgeDestroyed, pending: base.badgePending,
  }
  return map[outcome] || base.badgePending
}

function CompanyHeader({ settings, title, subtitle, refLabel, refValue }: {
  settings: CompanySettings, title: string, subtitle: string, refLabel: string, refValue: string
}) {
  return (
    <View style={base.headerBar}>
      <View>
        <Text style={base.companyName}>{settings.company_name}</Text>
        <Text style={base.companyDetail}>{settings.address_line1}{settings.address_line2 ? `, ${settings.address_line2}` : ''}, {settings.city}, {settings.postcode}</Text>
        <Text style={base.companyDetail}>{settings.phone}  |  {settings.email}</Text>
        <Text style={base.companyDetail}>Waste Carrier Reg: {settings.waste_carrier_reg}</Text>
      </View>
      <View style={base.docTitleBlock}>
        <Text style={base.docTitle}>{title}</Text>
        <Text style={base.docSubtitle}>{subtitle}</Text>
        <View style={base.refPill}>
          <Text style={base.refLabel}>{refLabel}</Text>
          <Text style={base.refValue}>{refValue}</Text>
        </View>
      </View>
    </View>
  )
}

function PageFooter({ settings, legal }: { settings: CompanySettings, legal: string }) {
  return (
    <View style={base.footer} fixed>
      <Text style={base.footerText}>{legal}</Text>
      <Text style={base.footerText}>{settings.company_name}  |  Waste Carrier Reg: {settings.waste_carrier_reg}  |  {settings.email}</Text>
      <Text style={base.footerPage} render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
    </View>
  )
}

interface PDFProps {
  collection: Collection & { clients: any }
  devices: Device[]
  settings: CompanySettings
}

// ─── 1. WASTE TRANSFER NOTE ──────────────────────────────────────────────────
export function WasteTransferNotePDF({ collection, devices, settings }: PDFProps) {
  return (
    <Document title={`Waste Transfer Note — ${collection.waste_transfer_note_ref}`}>
      <Page size="A4" style={base.page}>
        <CompanyHeader
          settings={settings}
          title="Waste Transfer Note"
          subtitle="Environmental Protection (Duty of Care) Regulations 1991"
          refLabel="WTN Reference"
          refValue={collection.waste_transfer_note_ref}
        />

        <View style={base.body}>
          {/* Date strip */}
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 16 }}>
            <Text style={{ fontSize: 8, color: MUTED }}>Date Generated: </Text>
            <Text style={{ fontSize: 8, fontFamily: 'Helvetica-Bold', color: NAVY }}>{formatDate(new Date().toISOString())}</Text>
          </View>

          {/* Parties */}
          <View style={base.infoRow}>
            <View style={base.infoBox}>
              <Text style={base.infoBoxTitle}>Transferor (Waste Producer)</Text>
              <Text style={base.infoValue}>{collection.clients?.company_name}</Text>
              <Text style={base.infoValueNormal}>{collection.clients?.contact_name}</Text>
              <Text style={base.infoValueNormal}>{collection.clients?.address_line1}{collection.clients?.address_line2 ? `, ${collection.clients.address_line2}` : ''}</Text>
              <Text style={base.infoValueNormal}>{collection.clients?.city}, {collection.clients?.postcode}</Text>
              <Text style={[base.infoLabel, { marginTop: 8 }]}>Email</Text>
              <Text style={base.infoValueNormal}>{collection.clients?.email}</Text>
            </View>
            <View style={base.infoBox}>
              <Text style={base.infoBoxTitle}>Transferee (Waste Carrier)</Text>
              <Text style={base.infoValue}>{settings.company_name}</Text>
              <Text style={base.infoValueNormal}>{settings.address_line1}, {settings.city}, {settings.postcode}</Text>
              <Text style={[base.infoLabel, { marginTop: 8 }]}>Waste Carrier Registration</Text>
              <Text style={base.infoValue}>{settings.waste_carrier_reg}</Text>
            </View>
          </View>

          {/* Collection details */}
          <View style={base.infoBox}>
            <Text style={base.infoBoxTitle}>Collection Details</Text>
            <View style={{ flexDirection: 'row', gap: 30 }}>
              <View>
                <Text style={base.infoLabel}>Collection Date</Text>
                <Text style={base.infoValue}>{formatDate(collection.collection_date)}</Text>
              </View>
              <View>
                <Text style={base.infoLabel}>Collected By</Text>
                <Text style={base.infoValue}>{collection.collected_by}</Text>
              </View>
              <View>
                <Text style={base.infoLabel}>Collection Address</Text>
                <Text style={base.infoValue}>{collection.collection_address}</Text>
              </View>
              <View>
                <Text style={base.infoLabel}>Items Received</Text>
                <Text style={base.infoValue}>{collection.item_count_received}</Text>
              </View>
              <View>
                <Text style={base.infoLabel}>Condition</Text>
                <Text style={base.infoValue}>{collection.collection_condition}</Text>
              </View>
            </View>
          </View>

          {/* Waste description */}
          <View style={{ marginTop: 16 }}>
            <Text style={base.sectionHeading}>Description of Waste Transferred ({devices.length} items)</Text>
            <View style={base.tableHeader}>
              <Text style={[base.tableHeaderCell, { width: '14%' }]}>Asset ID</Text>
              <Text style={[base.tableHeaderCell, { width: '14%' }]}>Make</Text>
              <Text style={[base.tableHeaderCell, { width: '20%' }]}>Model</Text>
              <Text style={[base.tableHeaderCell, { width: '22%' }]}>Serial Number</Text>
              <Text style={[base.tableHeaderCell, { width: '14%' }]}>Type</Text>
              <Text style={[base.tableHeaderCell, { width: '16%' }]}>Condition</Text>
            </View>
            {devices.map((d, i) => (
              <View key={d.id} style={i % 2 === 0 ? base.tableRow : base.tableRowAlt}>
                <Text style={[base.tableCellBold, { width: '14%' }]}>{d.asset_id}</Text>
                <Text style={[base.tableCell, { width: '14%' }]}>{d.make}</Text>
                <Text style={[base.tableCell, { width: '20%' }]}>{d.model}</Text>
                <Text style={[base.tableCell, { width: '22%' }]}>{d.serial_number}</Text>
                <Text style={[base.tableCell, { width: '14%', textTransform: 'capitalize' }]}>{d.device_type}</Text>
                <Text style={[base.tableCell, { width: '16%', textTransform: 'capitalize' }]}>{d.condition_received}</Text>
              </View>
            ))}
          </View>

          {/* Summary */}
          <View style={base.summaryBar}>
            <View style={base.summaryItem}><Text style={base.summaryValue}>{devices.length}</Text><Text style={base.summaryLabel}>Total Items</Text></View>
            <View style={base.summaryItem}><Text style={base.summaryValue}>{collection.item_count_received}</Text><Text style={base.summaryLabel}>Items Received</Text></View>
          </View>

          {/* Signatures */}
          <View style={base.sigBlock}>
            <View style={{ flex: 1 }}>
              <Text style={[base.infoLabel, { marginBottom: 20 }]}>Transferor Signature</Text>
              <View style={base.sigLine} />
              <Text style={base.sigLabel}>Name / Date</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[base.infoLabel, { marginBottom: 20 }]}>Transferee Signature ({settings.company_name})</Text>
              <View style={base.sigLine} />
              <Text style={base.sigLabel}>Name / Date</Text>
            </View>
          </View>
        </View>

        <PageFooter settings={settings} legal="This Waste Transfer Note is issued under the Environmental Protection (Duty of Care) Regulations 1991. Both parties must retain a copy for a minimum of 3 years. Best practice retention: 6 years." />
      </Page>
    </Document>
  )
}

// ─── 2. WEEE DISPOSAL CERTIFICATE ────────────────────────────────────────────
export function WEEEDisposalCertificatePDF({ collection, devices, settings }: PDFProps) {
  const reused = devices.filter(d => d.outcome === 'reused').length
  const recycled = devices.filter(d => d.outcome === 'recycled').length
  const parts = devices.filter(d => d.outcome === 'parts').length
  const destroyed = devices.filter(d => d.outcome === 'destroyed').length
  const pending = devices.filter(d => d.outcome === 'pending').length

  return (
    <Document title={`WEEE Disposal Certificate — ${collection.waste_transfer_note_ref}`}>
      <Page size="A4" style={base.page}>
        <CompanyHeader
          settings={settings}
          title="WEEE Disposal Certificate"
          subtitle="Waste Electrical & Electronic Equipment Regulations 2013"
          refLabel="Certificate Reference"
          refValue={`CERT-${collection.waste_transfer_note_ref.replace('WTN-', '')}`}
        />

        <View style={base.body}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16, alignItems: 'center' }}>
            <View style={{ backgroundColor: '#dcfce7', borderRadius: 4, paddingHorizontal: 10, paddingVertical: 5, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={{ fontSize: 8, color: GREEN, fontFamily: 'Helvetica-Bold' }}>✓  WEEE COMPLIANT DISPOSAL CONFIRMED</Text>
            </View>
            <Text style={{ fontSize: 8, color: MUTED }}>Date Issued: {formatDate(new Date().toISOString())}</Text>
          </View>

          {/* Certificate issued to */}
          <View style={base.infoRow}>
            <View style={[base.infoBox, { flex: 2 }]}>
              <Text style={base.infoBoxTitle}>Certificate Issued To</Text>
              <Text style={base.infoValue}>{collection.clients?.company_name}</Text>
              <Text style={base.infoValueNormal}>{collection.clients?.contact_name}</Text>
              <Text style={base.infoValueNormal}>{collection.clients?.address_line1}, {collection.clients?.city}, {collection.clients?.postcode}</Text>
              {collection.clients?.company_reg_number && (
                <>
                  <Text style={base.infoLabel}>Company Registration</Text>
                  <Text style={base.infoValueNormal}>{collection.clients.company_reg_number}</Text>
                </>
              )}
            </View>
            <View style={[base.infoBox, { flex: 1 }]}>
              <Text style={base.infoBoxTitle}>Collection Reference</Text>
              <Text style={base.infoLabel}>WTN Reference</Text>
              <Text style={base.infoValue}>{collection.waste_transfer_note_ref}</Text>
              <Text style={base.infoLabel}>Collection Date</Text>
              <Text style={base.infoValue}>{formatDate(collection.collection_date)}</Text>
              <Text style={base.infoLabel}>Collected By</Text>
              <Text style={base.infoValue}>{collection.collected_by}</Text>
            </View>
          </View>

          {/* Device table */}
          <Text style={base.sectionHeading}>Asset Disposal Record — {devices.length} Devices</Text>
          <View style={base.tableHeader}>
            <Text style={[base.tableHeaderCell, { width: '13%' }]}>Asset ID</Text>
            <Text style={[base.tableHeaderCell, { width: '12%' }]}>Make</Text>
            <Text style={[base.tableHeaderCell, { width: '18%' }]}>Model</Text>
            <Text style={[base.tableHeaderCell, { width: '18%' }]}>Serial Number</Text>
            <Text style={[base.tableHeaderCell, { width: '10%' }]}>Type</Text>
            <Text style={[base.tableHeaderCell, { width: '12%' }]}>Outcome</Text>
            <Text style={[base.tableHeaderCell, { width: '10%' }]}>HDD</Text>
            <Text style={[base.tableHeaderCell, { width: '7%' }]}>Wiped</Text>
          </View>
          {devices.map((d, i) => (
            <View key={d.id} style={i % 2 === 0 ? base.tableRow : base.tableRowAlt}>
              <Text style={[base.tableCellBold, { width: '13%' }]}>{d.asset_id}</Text>
              <Text style={[base.tableCell, { width: '12%' }]}>{d.make}</Text>
              <Text style={[base.tableCell, { width: '18%' }]}>{d.model}</Text>
              <Text style={[base.tableCell, { width: '18%' }]}>{d.serial_number}</Text>
              <Text style={[base.tableCell, { width: '10%', textTransform: 'capitalize' }]}>{d.device_type}</Text>
              <Text style={[outcomeStyle(d.outcome), { width: '12%' }]}>{d.outcome}</Text>
              <Text style={[base.tableCell, { width: '10%', textTransform: 'capitalize' }]}>{d.hdd_present?.replace('_', ' ')}</Text>
              <Text style={[base.tableCell, { width: '7%', textTransform: 'uppercase' }]}>{d.hdd_wiped}</Text>
            </View>
          ))}

          {/* Summary */}
          <View style={base.summaryBar}>
            <View style={base.summaryItem}><Text style={base.summaryValue}>{devices.length}</Text><Text style={base.summaryLabel}>Total</Text></View>
            <View style={base.summaryItem}><Text style={[base.summaryValue, { color: '#86efac' }]}>{reused}</Text><Text style={base.summaryLabel}>Reused</Text></View>
            <View style={base.summaryItem}><Text style={[base.summaryValue, { color: '#93c5fd' }]}>{recycled}</Text><Text style={base.summaryLabel}>Recycled</Text></View>
            <View style={base.summaryItem}><Text style={[base.summaryValue, { color: '#fde68a' }]}>{parts}</Text><Text style={base.summaryLabel}>Parts</Text></View>
            <View style={base.summaryItem}><Text style={[base.summaryValue, { color: '#fca5a5' }]}>{destroyed}</Text><Text style={base.summaryLabel}>Destroyed</Text></View>
            {pending > 0 && <View style={base.summaryItem}><Text style={[base.summaryValue, { color: '#cbd5e1' }]}>{pending}</Text><Text style={base.summaryLabel}>Pending</Text></View>}
          </View>

          {/* Authorisation */}
          <View style={base.sigBlock}>
            <View style={{ flex: 2 }}>
              <Text style={[base.infoLabel, { marginBottom: 4 }]}>Authorised By</Text>
              <Text style={{ fontSize: 9, fontFamily: 'Helvetica-Bold', color: NAVY }}>{settings.company_name}</Text>
              <Text style={{ fontSize: 8, color: MUTED, marginTop: 2 }}>{settings.waste_carrier_reg}</Text>
              <View style={[base.sigLine, { marginTop: 16 }]} />
              <Text style={base.sigLabel}>Signature / Date</Text>
            </View>
            <View style={{ flex: 1, backgroundColor: LIGHT, borderRadius: 4, padding: 10 }}>
              <Text style={{ fontSize: 7, color: MUTED, lineHeight: 1.6 }}>
                This certificate confirms that the above WEEE has been collected and processed in accordance with the WEEE Regulations 2013. All items have been handled by a registered waste carrier and disposed of via authorised channels.
              </Text>
            </View>
          </View>
        </View>

        <PageFooter settings={settings} legal="This document serves as evidence of WEEE disposal in accordance with the Waste Electrical and Electronic Equipment Regulations 2013 and the Environmental Protection (Duty of Care) Regulations 1991. Records retained for minimum 6 years." />
      </Page>
    </Document>
  )
}

// ─── 3. ASSET AUDIT REPORT ───────────────────────────────────────────────────
export function AssetAuditReportPDF({ collection, devices, settings }: PDFProps) {
  return (
    <Document title={`Asset Audit Report — ${collection.waste_transfer_note_ref}`}>
      <Page size="A4" style={base.page}>
        <CompanyHeader
          settings={settings}
          title="Asset Audit Report"
          subtitle="Full IT Asset Disposal Record"
          refLabel="Report Reference"
          refValue={`RPT-${collection.waste_transfer_note_ref.replace('WTN-', '')}`}
        />

        <View style={base.body}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
            <Text style={{ fontSize: 8, color: MUTED }}>Generated: {formatDate(new Date().toISOString())}</Text>
            <Text style={{ fontSize: 8, color: MUTED }}>WTN: <Text style={{ fontFamily: 'Helvetica-Bold', color: NAVY }}>{collection.waste_transfer_note_ref}</Text></Text>
          </View>

          <View style={base.infoRow}>
            <View style={base.infoBox}>
              <Text style={base.infoBoxTitle}>Client</Text>
              <Text style={base.infoValue}>{collection.clients?.company_name}</Text>
              <Text style={base.infoValueNormal}>{collection.clients?.contact_name}  |  {collection.clients?.email}</Text>
            </View>
            <View style={base.infoBox}>
              <Text style={base.infoBoxTitle}>Collection</Text>
              <View style={{ flexDirection: 'row', gap: 20 }}>
                <View><Text style={base.infoLabel}>Date</Text><Text style={base.infoValue}>{formatDate(collection.collection_date)}</Text></View>
                <View><Text style={base.infoLabel}>Collected By</Text><Text style={base.infoValue}>{collection.collected_by}</Text></View>
                <View><Text style={base.infoLabel}>Status</Text><Text style={[base.infoValue, { textTransform: 'capitalize' }]}>{collection.status?.replace('_', ' ')}</Text></View>
              </View>
            </View>
          </View>

          {/* Full detail table */}
          <Text style={base.sectionHeading}>Complete Asset Register — {devices.length} Devices</Text>
          <View style={base.tableHeader}>
            <Text style={[base.tableHeaderCell, { width: '12%' }]}>Asset ID</Text>
            <Text style={[base.tableHeaderCell, { width: '10%' }]}>Make</Text>
            <Text style={[base.tableHeaderCell, { width: '15%' }]}>Model</Text>
            <Text style={[base.tableHeaderCell, { width: '16%' }]}>Serial No.</Text>
            <Text style={[base.tableHeaderCell, { width: '9%' }]}>Type</Text>
            <Text style={[base.tableHeaderCell, { width: '9%' }]}>Condition</Text>
            <Text style={[base.tableHeaderCell, { width: '10%' }]}>Outcome</Text>
            <Text style={[base.tableHeaderCell, { width: '10%' }]}>Processed</Text>
            <Text style={[base.tableHeaderCell, { width: '9%' }]}>Cert Ref</Text>
          </View>
          {devices.map((d, i) => (
            <View key={d.id} style={i % 2 === 0 ? base.tableRow : base.tableRowAlt}>
              <Text style={[base.tableCellBold, { width: '12%' }]}>{d.asset_id}</Text>
              <Text style={[base.tableCell, { width: '10%' }]}>{d.make}</Text>
              <Text style={[base.tableCell, { width: '15%' }]}>{d.model}</Text>
              <Text style={[base.tableCell, { width: '16%' }]}>{d.serial_number}</Text>
              <Text style={[base.tableCell, { width: '9%', textTransform: 'capitalize' }]}>{d.device_type}</Text>
              <Text style={[base.tableCell, { width: '9%', textTransform: 'capitalize' }]}>{d.condition_received}</Text>
              <Text style={[outcomeStyle(d.outcome), { width: '10%' }]}>{d.outcome}</Text>
              <Text style={[base.tableCell, { width: '10%' }]}>{formatDate(d.date_processed)}</Text>
              <Text style={[base.tableCell, { width: '9%', fontSize: 7 }]}>{d.certificate_ref}</Text>
            </View>
          ))}

          {/* Summary */}
          <View style={base.summaryBar}>
            {[
              { label: 'Total Devices', value: devices.length, color: WHITE },
              { label: 'Reused', value: devices.filter(d => d.outcome === 'reused').length, color: '#86efac' },
              { label: 'Recycled', value: devices.filter(d => d.outcome === 'recycled').length, color: '#93c5fd' },
              { label: 'Parts', value: devices.filter(d => d.outcome === 'parts').length, color: '#fde68a' },
              { label: 'Destroyed', value: devices.filter(d => d.outcome === 'destroyed').length, color: '#fca5a5' },
              { label: 'Pending', value: devices.filter(d => d.outcome === 'pending').length, color: '#cbd5e1' },
            ].map(({ label, value, color }) => (
              <View key={label} style={base.summaryItem}>
                <Text style={[base.summaryValue, { color }]}>{value}</Text>
                <Text style={base.summaryLabel}>{label}</Text>
              </View>
            ))}
          </View>

          {/* Notes */}
          {collection.notes && (
            <View style={[base.infoBox, { marginTop: 16 }]}>
              <Text style={base.infoBoxTitle}>Collection Notes</Text>
              <Text style={base.infoValueNormal}>{collection.notes}</Text>
            </View>
          )}
        </View>

        <PageFooter settings={settings} legal="This Asset Audit Report is produced for compliance and record-keeping purposes. All WEEE has been processed in accordance with the Waste Electrical and Electronic Equipment Regulations 2013. Records retained for minimum 6 years." />
      </Page>
    </Document>
  )
}
