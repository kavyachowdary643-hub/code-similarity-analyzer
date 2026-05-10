# 🔧 Fix Registration Error - Complete Setup Guide

## Problem: "Registration failed"

The registration is failing because the **Supabase database tables don't exist yet**. 

## ✅ Solution: Create Tables in Supabase

### Step 1: Open Supabase SQL Editor

1. Go to [Supabase Dashboard](https://app.supabase.co)
2. Select your project: **bzhlhurpsshulcsnijcl**
3. Click **SQL Editor** (left sidebar)
4. Click **"New Query"** button

### Step 2: Copy & Run These SQL Queries

Run these queries **one by one** in the SQL Editor. Copy each section and click **Run**:

#### Query 1: Create Users Table
```sql
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
```
**Expected Output**: `CREATE TABLE` ✅

#### Query 2: Create Analyses Table
```sql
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
```
**Expected Output**: `CREATE TABLE` ✅

#### Query 3: Create Indexes
```sql
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username);
CREATE INDEX IF NOT EXISTS idx_analyses_user_id ON public.analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON public.analyses(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analyses_similarity ON public.analyses(similarity);
```
**Expected Output**: `CREATE INDEX` (multiple times) ✅

#### Query 4: Enable Row Level Security
```sql
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;
```
**Expected Output**: `ALTER TABLE` (twice) ✅

#### Query 5: Create Security Policies
```sql
-- Drop existing policies first
DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
DROP POLICY IF EXISTS "Users can view their own analyses" ON public.analyses;
DROP POLICY IF EXISTS "Users can create their own analyses" ON public.analyses;
DROP POLICY IF EXISTS "Users can update their own analyses" ON public.analyses;
DROP POLICY IF EXISTS "Users can delete their own analyses" ON public.analyses;

-- Create new policies for users table
CREATE POLICY "Users can view their own profile"
  ON public.users
  FOR SELECT
  USING (auth.uid()::text = id::text);

CREATE POLICY "Users can update their own profile"
  ON public.users
  FOR UPDATE
  USING (auth.uid()::text = id::text)
  WITH CHECK (auth.uid()::text = id::text);

-- Create policies for analyses table
CREATE POLICY "Users can view their own analyses"
  ON public.analyses
  FOR SELECT
  USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can create their own analyses"
  ON public.analyses
  FOR INSERT
  WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update their own analyses"
  ON public.analyses
  FOR UPDATE
  USING (auth.uid()::text = user_id::text)
  WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can delete their own analyses"
  ON public.analyses
  FOR DELETE
  USING (auth.uid()::text = user_id::text);
```
**Expected Output**: `DROP POLICY`, `CREATE POLICY` (multiple times) ✅

### Step 3: Verify Tables Were Created

Run this verification query:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('users', 'analyses');
```

**Expected Result**: Two rows showing `users` and `analyses` tables ✅

### Step 4: Restart Backend Server

In your terminal, run:
```bash
cd "d:\Download\logic-detective-main (1)\logic-detective-main"
npm run dev
```

Expected output:
```
✓ Supabase connected successfully
✓ Server running on http://localhost:5000
```

### Step 5: Try Registration Again

1. Go to `http://localhost:8080`
2. Click "Sign Up"
3. Fill in:
   - Username: `maddishiva` (or any username)
   - Email: `maddishiva1989@gmail.com`
   - Password: anything
4. Click "Sign Up"
5. Should now work! ✅

---

## 🚨 Troubleshooting

### Error: "relation \"users\" does not exist"
- **Cause**: Table not created
- **Fix**: Run Query 1 above

### Error: "duplicate key value violates unique constraint"
- **Cause**: Email or username already exists
- **Fix**: Use a different email/username

### Error: "password authentication failed"
- **Cause**: Supabase credentials wrong
- **Fix**: Check `.env` file matches Supabase project

### Error: "EADDRINUSE: address already in use :::5000"
- **Cause**: Another process using port 5000
- **Fix**: Run `taskkill /F /IM node.exe` then restart

---

## 📝 Full SQL Script (All at Once)

If you want to run everything in one go, use this complete script:

```sql
-- Create users table
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create analyses table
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

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username);
CREATE INDEX IF NOT EXISTS idx_analyses_user_id ON public.analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON public.analyses(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analyses_similarity ON public.analyses(similarity);

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;

-- Drop old policies
DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
DROP POLICY IF EXISTS "Users can view their own analyses" ON public.analyses;
DROP POLICY IF EXISTS "Users can create their own analyses" ON public.analyses;
DROP POLICY IF EXISTS "Users can update their own analyses" ON public.analyses;
DROP POLICY IF EXISTS "Users can delete their own analyses" ON public.analyses;

-- Create policies
CREATE POLICY "Users can view their own profile"
  ON public.users FOR SELECT USING (auth.uid()::text = id::text);

CREATE POLICY "Users can update their own profile"
  ON public.users FOR UPDATE USING (auth.uid()::text = id::text) WITH CHECK (auth.uid()::text = id::text);

CREATE POLICY "Users can view their own analyses"
  ON public.analyses FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can create their own analyses"
  ON public.analyses FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update their own analyses"
  ON public.analyses FOR UPDATE USING (auth.uid()::text = user_id::text) WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can delete their own analyses"
  ON public.analyses FOR DELETE USING (auth.uid()::text = user_id::text);
```

---

## ✅ When Done Successfully

You'll see:
- ✅ Registration works
- ✅ Users saved to Supabase
- ✅ Dashboard shows empty history
- ✅ Can save analysis results
- ✅ Analysis history appears in Dashboard

---

**Location**: [SETUP_FIX_GUIDE.md](SETUP_FIX_GUIDE.md)  
**Last Updated**: April 14, 2026
