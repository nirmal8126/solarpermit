#!/bin/bash

# SolarPermit Database Migration Script
# This script runs all migrations in the correct order

set -e  # Exit on error

SUPABASE_URL="${NEXT_PUBLIC_SUPABASE_URL}"
SUPABASE_KEY="${NEXT_PUBLIC_SUPABASE_ANON_KEY}"

if [ -z "$SUPABASE_URL" ] || [ -z "$SUPABASE_KEY" ]; then
  echo "Error: SUPABASE_URL and SUPABASE_KEY must be set in .env.local"
  exit 1
fi

echo "🚀 Starting SolarPermit Database Migration..."
echo "📍 Supabase Project: $SUPABASE_URL"
echo ""

# Function to run SQL file
run_migration() {
  local file=$1
  local name=$2
  
  echo "⏳ Running: $name"
  
  # Read the SQL file and execute it
  sql_content=$(<"$file")
  
  # Use curl to execute the migration via Supabase API
  response=$(curl -s -X POST \
    "$SUPABASE_URL/rest/v1/sql" \
    -H "Authorization: Bearer $SUPABASE_KEY" \
    -H "Content-Type: application/json" \
    -d "{\"sql\": $(echo "$sql_content" | jq -Rs .)}")
  
  if echo "$response" | grep -q "error"; then
    echo "❌ Error running $name:"
    echo "$response" | jq '.message' 2>/dev/null || echo "$response"
    exit 1
  else
    echo "✅ $name completed"
  fi
  echo ""
}

# Run migrations in order
run_migration "supabase/migrations/001_create_base_schema.sql" "Create Base Schema"
run_migration "supabase/migrations/009_enable_rls.sql" "Enable Row Level Security"
run_migration "supabase/migrations/010_rls_policies.sql" "Create RLS Policies"
run_migration "supabase/migrations/011_activity_trigger.sql" "Create Activity Triggers"
run_migration "supabase/migrations/012_rpc_helpers.sql" "Create RPC Helpers"

echo "✨ All migrations completed successfully!"
echo ""
echo "📊 Your database schema is ready to use."
