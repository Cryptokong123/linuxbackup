const { createClient } = require('@supabase/supabase-js')

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const PROJECT_REF = process.env.SUPABASE_PROJECT_REF

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
})

async function runSQL(sql) {
  const res = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${SERVICE_KEY}`
    },
    body: JSON.stringify({ query: sql })
  })
  const text = await res.text()
  return { status: res.status, body: text }
}

async function main() {
  // Fix the trigger
  console.log('Fixing trigger...')
  const fix = await runSQL(`
    DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
    CREATE OR REPLACE FUNCTION public.handle_new_user()
    RETURNS TRIGGER AS $$
    BEGIN
      INSERT INTO public.profiles (id, role)
      VALUES (NEW.id, 'client')
      ON CONFLICT (id) DO NOTHING;
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql SECURITY DEFINER;
    CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
  `)
  console.log('Trigger fix:', fix.status, fix.body)

  // Create admin user
  console.log('\nCreating admin user...')
  const { data: adminData, error: adminError } = await supabase.auth.admin.createUser({
    email: 'admin@weeetracker.com',
    password: 'Admin1234!',
    email_confirm: true,
  })
  if (adminError) {
    console.error('Admin error:', adminError.message)
  } else {
    console.log('Admin created:', adminData.user.id)
    const { error } = await supabase.from('profiles').upsert({ id: adminData.user.id, role: 'admin' })
    if (error) console.error('Profile error:', error.message)
    else console.log('Admin role set')
  }

  // Create client user
  console.log('\nCreating client user...')
  const { data: clientData, error: clientError } = await supabase.auth.admin.createUser({
    email: 'client@testcompany.com',
    password: 'Client1234!',
    email_confirm: true,
  })
  if (clientError) {
    console.error('Client error:', clientError.message)
  } else {
    console.log('Client user created:', clientData.user.id)
    await supabase.from('profiles').upsert({ id: clientData.user.id, role: 'client' })

    const { data: rec, error: recErr } = await supabase.from('clients').insert({
      company_name: 'Test Company Ltd',
      contact_name: 'John Smith',
      email: 'client@testcompany.com',
      phone: '01234 567890',
      address_line1: '123 Test Street',
      city: 'London',
      postcode: 'EC1A 1BB',
      auth_user_id: clientData.user.id,
      is_active: true,
    }).select().single()

    if (recErr) console.error('Client record error:', recErr.message)
    else console.log('Client record created:', rec.id)
  }

  console.log('\n✓ Admin:  admin@weeetracker.com  /  Admin1234!')
  console.log('✓ Client: client@testcompany.com  /  Client1234!')
}

main()
