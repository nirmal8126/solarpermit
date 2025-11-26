-- Create storage bucket for plan_sets if it does not exist
-- Supabase SQL function storage.create_bucket is available in Supabase projects
DO $$
BEGIN
  PERFORM storage.create_bucket('plan_sets', true);
EXCEPTION WHEN others THEN
  -- ignore if already exists or function not available in preview
  RAISE NOTICE 'Could not create bucket plan_sets (may already exist or storage extension not available): %', SQLERRM;
END$$;
