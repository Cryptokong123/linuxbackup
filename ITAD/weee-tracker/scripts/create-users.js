const { createClient } = require('@supabase/supabase-js')

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

async function createUsers() {
  console.log('Creating admin user...')
  const { data: adminData, error: adminError } = await supabase.auth.admin.createUser({
    email: 'admin@weeetracker.com',
    password: 'Admin1234!',
    email_confirm: true,
  })
  if (adminError) {
    console.error('Admin error:', adminError.message)
  } else {
    console.log('Admin created:', adminData.user.id)
    // Set role to admin
    const { error: roleError } = await supabase
      .from('profiles')
      .update({ role: 'admin' })
      .eq('id', adminData.user.id)
    if (roleError) console.error('Role error:', roleError.message)
    else console.log('Admin role set successfully')
  }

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

    // Create a client record and link it
    const { data: clientRecord, error: clientRecordError } = await supabase
      .from('clients')
      .insert({
        company_name: 'Test Company Ltd',
        contact_name: 'John Smith',
        email: 'client@testcompany.com',
        phone: '01234 567890',
        address_line1: '123 Test Street',
        city: 'London',
        postcode: 'EC1A 1BB',
        auth_user_id: clientData.user.id,
        is_active: true,
      })
      .select()
      .single()

    if (clientRecordError) console.error('Client record error:', clientRecordError.message)
    else console.log('Client record created and linked:', clientRecord.id)
  }

  console.log('\n--- Done ---')
  console.log('Admin login:  admin@weeetracker.com / Admin1234!')
  console.log('Client login: client@testcompany.com / Client1234!')
}

createUsers()
