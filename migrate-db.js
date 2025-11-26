#!/usr/bin/env node

/**
 * Database Migration Script for SolarPermit
 * Run migrations in the correct order
 */

const fs = require('fs');
const path = require('path');

// Import Supabase client
const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Error: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are required in .env.local');
  process.exit(1);
}

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseKey);

const migrations = [
  'supabase/migrations/001_create_base_schema.sql',
  'supabase/migrations/009_enable_rls.sql',
  'supabase/migrations/010_rls_policies.sql',
  'supabase/migrations/011_activity_trigger.sql',
  'supabase/migrations/012_rpc_helpers.sql',
];

async function runMigrations() {
  console.log('🚀 Starting SolarPermit Database Migration...');
  console.log(`📍 Supabase Project: ${supabaseUrl}`);
  console.log('');

  for (const migration of migrations) {
    const fullPath = path.join(__dirname, migration);
    
    if (!fs.existsSync(fullPath)) {
      console.error(`❌ Migration file not found: ${migration}`);
      process.exit(1);
    }

    const sql = fs.readFileSync(fullPath, 'utf-8');
    const name = path.basename(migration);

    console.log(`⏳ Running: ${name}`);

    try {
      const { error } = await supabase.rpc('exec', { query: sql });
      
      if (error) {
        // Try alternative approach - split by semicolons and execute statements
        const statements = sql.split(';').filter(stmt => stmt.trim());
        
        for (const statement of statements) {
          if (!statement.trim()) continue;
          
          const { error: stmtError } = await supabase.rpc('exec', { query: statement + ';' });
          if (stmtError) {
            console.error(`❌ Error in ${name}:`);
            console.error(stmtError.message);
            process.exit(1);
          }
        }
      }
      
      console.log(`✅ ${name} completed`);
    } catch (error) {
      console.error(`❌ Error running ${name}:`);
      console.error(error.message);
      process.exit(1);
    }
    
    console.log('');
  }

  console.log('✨ All migrations completed successfully!');
  console.log('📊 Your database schema is ready to use.');
}

runMigrations().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
