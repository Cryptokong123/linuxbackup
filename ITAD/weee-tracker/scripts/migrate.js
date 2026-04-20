const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
)

const sql = fs.readFileSync(path.join(__dirname, '../supabase/migrations/001_initial_schema.sql'), 'utf8')

// Split into individual statements and run each
async function run() {
  const { error } = await supabase.rpc('exec_sql', { sql_query: sql }).catch(() => ({ error: 'rpc not available' }))
  
  // Use the REST API directly instead
  const res = await fetch(`https://process.env.NEXT_PUBLIC_SUPABASE_URL/rest/v1/rpc/exec_sql`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY,
      'Authorization': `Bearer process.env.SUPABASE_SERVICE_ROLE_KEY`
    },
    body: JSON.stringify({ sql_query: sql })
  })
  console.log(await res.text())
}

run()
