// Check what's in the profiles table and fix the trigger
const { createClient } = require('@supabase/supabase-js')

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

async function check() {
  const { data, error } = await supabase.from('profiles').select('*').limit(5)
  console.log('Profiles:', data, error)

  const { data: clients, error: ce } = await supabase.from('clients').select('*').limit(5)
  console.log('Clients:', clients, ce)
}

check()
