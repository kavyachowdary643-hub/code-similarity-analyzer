-- ============================================================================
-- FIX RLS POLICIES FOR UPSERT OPERATIONS (Run in Supabase SQL Editor)
-- ============================================================================

-- 1. DROP EXISTING POLICIES
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;

-- 2. CREATE UPDATED POLICY FOR INSERT/UPSERT (Allows both insert and upsert)
CREATE POLICY "Users can manage their own profile"
  ON public.users
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- 3. CREATE UPDATED POLICY FOR UPDATE
CREATE POLICY "Users can update their own profile"
  ON public.users
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 4. VERIFY POLICIES
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  qual,
  with_check
FROM pg_policies
WHERE tablename IN ('users', 'analyses')
ORDER BY tablename, policyname;
