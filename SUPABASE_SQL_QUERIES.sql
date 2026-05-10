-- ============================================================================
-- Logic Detective - Supabase SQL Setup Queries
-- Run these queries in Supabase SQL Editor (one by one or all at once)
-- Database: PostgreSQL
-- Last Updated: April 14, 2026
-- ============================================================================

-- ============================================================================
-- 1. CREATE USERS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Add comment to table
COMMENT ON TABLE public.users IS 'Stores user account information for Logic Detective';
COMMENT ON COLUMN public.users.id IS 'Unique identifier (UUID)';
COMMENT ON COLUMN public.users.username IS 'Username (3-50 characters, unique)';
COMMENT ON COLUMN public.users.email IS 'Email address (unique, valid email format)';
COMMENT ON COLUMN public.users.password IS 'Hashed password using bcryptjs';
COMMENT ON COLUMN public.users.created_at IS 'Account creation timestamp';
COMMENT ON COLUMN public.users.updated_at IS 'Last account update timestamp';

-- ============================================================================
-- 2. CREATE ANALYSES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  code1 TEXT NOT NULL,
  code2 TEXT NOT NULL,
  similarity NUMERIC NOT NULL CHECK (similarity >= 0 AND similarity <= 100),
  details JSONB DEFAULT '{"tokenSimilarity": 0, "structureSimilarity": 0, "logicMatch": false}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Add comment to table
COMMENT ON TABLE public.analyses IS 'Stores code similarity analysis results';
COMMENT ON COLUMN public.analyses.id IS 'Unique identifier (UUID)';
COMMENT ON COLUMN public.analyses.user_id IS 'Foreign key to users table';
COMMENT ON COLUMN public.analyses.code1 IS 'First code snippet for comparison';
COMMENT ON COLUMN public.analyses.code2 IS 'Second code snippet for comparison';
COMMENT ON COLUMN public.analyses.similarity IS 'Overall similarity percentage (0-100)';
COMMENT ON COLUMN public.analyses.details IS 'JSON object with tokenSimilarity, structureSimilarity, and logicMatch';
COMMENT ON COLUMN public.analyses.created_at IS 'Analysis creation timestamp';
COMMENT ON COLUMN public.analyses.updated_at IS 'Last analysis update timestamp';

-- ============================================================================
-- 3. CREATE INDEXES FOR PERFORMANCE
-- ============================================================================

-- Users table indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username);

-- Analyses table indexes
CREATE INDEX IF NOT EXISTS idx_analyses_user_id ON public.analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON public.analyses(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analyses_similarity ON public.analyses(similarity);

-- ============================================================================
-- 4. ENABLE ROW LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 5. DROP EXISTING POLICIES (if any) - DO THIS FIRST IF UPDATING
-- ============================================================================

-- Drop existing users policies
DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;

-- Drop existing analyses policies
DROP POLICY IF EXISTS "Users can view their own analyses" ON public.analyses;
DROP POLICY IF EXISTS "Users can create their own analyses" ON public.analyses;
DROP POLICY IF EXISTS "Users can update their own analyses" ON public.analyses;
DROP POLICY IF EXISTS "Users can delete their own analyses" ON public.analyses;

-- ============================================================================
-- 6. CREATE ROW LEVEL SECURITY POLICIES FOR USERS TABLE
-- ============================================================================

-- Policy: Users can view their own profile
CREATE POLICY "Users can view their own profile"
  ON public.users
  FOR SELECT
  USING (auth.uid()::text = id::text);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update their own profile"
  ON public.users
  FOR UPDATE
  USING (auth.uid()::text = id::text)
  WITH CHECK (auth.uid()::text = id::text);

-- ============================================================================
-- 7. CREATE ROW LEVEL SECURITY POLICIES FOR ANALYSES TABLE
-- ============================================================================

-- Policy: Users can view their own analyses
CREATE POLICY "Users can view their own analyses"
  ON public.analyses
  FOR SELECT
  USING (auth.uid()::text = user_id::text);

-- Policy: Users can create their own analyses
CREATE POLICY "Users can create their own analyses"
  ON public.analyses
  FOR INSERT
  WITH CHECK (auth.uid()::text = user_id::text);

-- Policy: Users can update their own analyses
CREATE POLICY "Users can update their own analyses"
  ON public.analyses
  FOR UPDATE
  USING (auth.uid()::text = user_id::text)
  WITH CHECK (auth.uid()::text = user_id::text);

-- Policy: Users can delete their own analyses
CREATE POLICY "Users can delete their own analyses"
  ON public.analyses
  FOR DELETE
  USING (auth.uid()::text = user_id::text);

-- ============================================================================
-- 8. ENABLE PUBLIC ACCESS FOR NO-AUTH OPERATIONS (Optional)
-- ============================================================================

-- If you want to allow unauthenticated users to perform some operations,
-- create these policies instead (comment out RLS policies above first)

-- Uncomment these if you want public API access without authentication:
-- ALTER TABLE public.analyses DISABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 9. USEFUL QUERIES FOR TESTING & MANAGEMENT
-- ============================================================================

-- View all users (admin only)
-- SELECT id, username, email, created_at FROM public.users;

-- View all analyses (admin only)
-- SELECT id, user_id, similarity, created_at FROM public.analyses;

-- Get user's analyses
-- SELECT * FROM public.analyses WHERE user_id = '<USER_ID>' ORDER BY created_at DESC;

-- Get high plagiarism cases (similarity >= 70%)
-- SELECT * FROM public.analyses WHERE similarity >= 70 ORDER BY similarity DESC;

-- Count user's analyses
-- SELECT COUNT(*) FROM public.analyses WHERE user_id = '<USER_ID>';

-- Get average similarity for a user
-- SELECT AVG(similarity) as avg_similarity FROM public.analyses WHERE user_id = '<USER_ID>';

-- Delete all analyses for a user
-- DELETE FROM public.analyses WHERE user_id = '<USER_ID>';

-- ============================================================================
-- 10. FOREIGN KEY CONSTRAINT VERIFICATION
-- ============================================================================

-- View foreign key constraints
-- SELECT constraint_name, table_name, column_name, foreign_table_name, foreign_column_name
-- FROM information_schema.key_column_usage
-- WHERE table_name = 'analyses';

-- ============================================================================
-- 11. TABLE STATISTICS
-- ============================================================================

-- Get table sizes
-- SELECT 
--   tablename,
--   pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
-- FROM pg_tables
-- WHERE schemaname = 'public'
-- ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- ============================================================================
-- 12. SAMPLE DATA FOR TESTING (Optional)
-- ============================================================================

-- Insert test user
-- INSERT INTO public.users (username, email, password)
-- VALUES (
--   'test_user',
--   'test@example.com',
--   '$2a$10$...'  -- Replace with actual bcryptjs hashed password
-- );

-- Insert test analysis
-- INSERT INTO public.analyses (user_id, code1, code2, similarity, details)
-- VALUES (
--   '<USER_ID>',
--   'def hello():\n    print("Hello")',
--   'def greet():\n    print("Hi")',
--   85,
--   '{"tokenSimilarity": 80, "structureSimilarity": 90, "logicMatch": true}'::jsonb
-- );

-- ============================================================================
-- 13. VERIFY SETUP
-- ============================================================================

-- Check if tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('users', 'analyses');

-- Check if indexes exist
SELECT indexname 
FROM pg_indexes 
WHERE schemaname = 'public' 
AND tablename IN ('users', 'analyses');

-- Check if RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('users', 'analyses');

-- ============================================================================
-- 14. CLEANUP (Use only if you need to reset)
-- ============================================================================

-- Drop analyses table (cascade deletes policies)
-- DROP TABLE IF EXISTS public.analyses CASCADE;

-- Drop users table (cascade deletes policies)
-- DROP TABLE IF EXISTS public.users CASCADE;

-- Drop all indexes
-- DROP INDEX IF EXISTS idx_users_email;
-- DROP INDEX IF EXISTS idx_users_username;
-- DROP INDEX IF EXISTS idx_analyses_user_id;
-- DROP INDEX IF EXISTS idx_analyses_created_at;
-- DROP INDEX IF EXISTS idx_analyses_similarity;

-- ============================================================================
-- END OF SETUP QUERIES
-- ============================================================================
