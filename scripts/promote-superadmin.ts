import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

// Load environment variables from .env.local
config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Error: Missing required environment variables');
  console.error('Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function promoteToSuperadmin(email: string, password?: string) {
  try {
    console.log(`\nPromoting user: ${email} to superadmin...`);

    let userId: string;

    // Try to find existing user
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id, email, role')
      .eq('email', email)
      .single();

    if (existingProfile) {
      console.log('✓ Found existing user');
      userId = existingProfile.id;
      
      if (existingProfile.role === 'superadmin') {
        console.log('ℹ User is already a superadmin');
        return;
      }
    } else {
      // Create new user if password provided
      if (!password) {
        console.error('✗ User not found and no password provided');
        console.error('Please provide a password to create a new user');
        process.exit(1);
      }

      console.log('Creating new auth user...');
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Failed to create user');

      userId = authData.user.id;
      console.log('✓ Auth user created');

      // Create profile with superadmin role
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          email,
          full_name: 'Platform Superadmin',
          role: 'superadmin',
        });

      if (profileError) throw profileError;
      console.log('✓ Profile created with superadmin role');
    }

    // Update existing profile to superadmin
    if (existingProfile) {
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ role: 'superadmin' })
        .eq('id', userId);

      if (updateError) throw updateError;
      console.log('✓ Profile updated to superadmin role');
    }

    console.log('\n✅ Success! User promoted to superadmin');
    console.log(`Email: ${email}`);
    console.log(`User ID: ${userId}`);
    console.log('\nYou can now login and access /superadmin');
  } catch (error: any) {
    console.error('\n✗ Error:', error.message);
    process.exit(1);
  }
}

// Get email and password from command line arguments
const email = process.argv[2];
const password = process.argv[3];

if (!email) {
  console.error('Usage: npm run promote-superadmin <email> [password]');
  console.error('\nExamples:');
  console.error('  npm run promote-superadmin admin@example.com StrongPass123  # Create new user');
  console.error('  npm run promote-superadmin existing@example.com             # Promote existing user');
  process.exit(1);
}

promoteToSuperadmin(email, password);
