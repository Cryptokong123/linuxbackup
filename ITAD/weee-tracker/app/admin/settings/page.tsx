import { createClient } from '@/lib/supabase/server'
import { SettingsForm } from '@/components/admin/settings-form'

export default async function SettingsPage() {
  const supabase = createClient()
  const { data: settings } = await supabase.from('company_settings').select('*').single()

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Settings</h1>
      <p className="text-gray-500 text-sm mb-8">Company details used on all generated documents</p>
      <SettingsForm settings={settings} />
    </div>
  )
}
