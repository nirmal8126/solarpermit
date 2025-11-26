# Database Migration Guide

## Option 1: Using Supabase Dashboard (Recommended for now)

1. Go to your Supabase project dashboard: https://app.supabase.com
2. Navigate to **SQL Editor**
3. Create a new query
4. Copy and paste the contents of each SQL file in order:
   - `supabase/migrations/001_create_base_schema.sql` (Create all tables and indexes)
   - `supabase/migrations/009_enable_rls.sql` (Enable Row Level Security)
   - `supabase/migrations/010_rls_policies.sql` (Create security policies)
   - `supabase/migrations/011_activity_trigger.sql` (Create triggers)
   - `supabase/migrations/012_rpc_helpers.sql` (Create RPC functions)
5. Run each script and verify there are no errors

## Option 2: Using Supabase CLI (Once installed)

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

## Option 3: Local Development with Supabase

Once Xcode Command Line Tools are updated, install Supabase CLI:

```bash
brew install supabase/tap/supabase
supabase init
supabase start  # Starts Docker-based local Supabase
```

## Environment Setup

Update `.env.local` with your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
STRIPE_SECRET_KEY=your_stripe_key
```

## Schema Overview

**Tables Created:**
- `companies` - Company information
- `profiles` - User profiles linked to companies
- `projects` - Solar permit projects
- `project_tasks` - Tasks within projects
- `project_activity` - Activity logs for projects
- `project_documents` - Document storage
- `notes` - Project notes
- `ahj_cache` - AHJ (Authority Having Jurisdiction) data cache
- `billing` - Billing and subscription info

**Security:**
- Row Level Security (RLS) enabled on all tables
- Policies enforce company-level isolation
- Users can only access their company's data

**Performance:**
- Indexes on all foreign keys and frequently queried fields
- Activity triggers for automatic audit logging
