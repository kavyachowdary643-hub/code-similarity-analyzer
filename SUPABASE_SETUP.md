# 🚀 Supabase Migration Guide for Logic Detective

Your project has been migrated from **MongoDB** to **Supabase**. Follow these steps to complete the setup.

## ✅ What Changed

- ✅ `.env` file updated with Supabase credentials
- ✅ Backend models converted to Supabase client
- ✅ Database operations converted to Supabase queries
- ✅ `mongoose` removed, `@supabase/supabase-js` added

## 📋 Setup Steps

### Step 1: Create Supabase Tables

Go to your Supabase dashboard and create the following tables in your SQL Editor:

#### Users Table
```sql
CREATE TABLE public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_username ON public.users(username);
```

#### Analyses Table
```sql
CREATE TABLE public.analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  code1 TEXT NOT NULL,
  code2 TEXT NOT NULL,
  similarity NUMERIC NOT NULL CHECK (similarity >= 0 AND similarity <= 100),
  details JSONB DEFAULT '{"tokenSimilarity": 0, "structureSimilarity": 0, "logicMatch": false}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX idx_analyses_user_id ON public.analyses(user_id);
CREATE INDEX idx_analyses_created_at ON public.analyses(created_at DESC);
```

### Step 2: Set Row Level Security (RLS)

Enable RLS on both tables for security:

```sql
-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;

-- Users table policies
-- Users can only read their own data
CREATE POLICY "Users can view their own profile"
  ON public.users FOR SELECT
  USING (auth.uid()::text = id::text);

-- Analyses table policies
-- Users can only read their own analyses
CREATE POLICY "Users can view their own analyses"
  ON public.analyses FOR SELECT
  USING (auth.uid()::text = user_id::text);

-- Users can insert their own analyses
CREATE POLICY "Users can create their own analyses"
  ON public.analyses FOR INSERT
  WITH CHECK (auth.uid()::text = user_id::text);

-- Users can delete their own analyses
CREATE POLICY "Users can delete their own analyses"
  ON public.analyses FOR DELETE
  USING (auth.uid()::text = user_id::text);
```

### Step 3: Update Environment Variables

Your `.env` file already has the basic credentials. Make sure it has:

```bash
SUPABASE_URL=https://bzhlhurpsshulcsnijcl.supabase.co
SUPABASE_ANON_KEY=sb_publishable_TrucZDeqgxvgoLkEt1gMmA_rKxoikSJ
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production!
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:8080
```

**To get the Service Role Key:**
1. Go to Supabase dashboard → Project Settings → API
2. Copy your `service_role` (secret) key
3. Add it to `.env` as `SUPABASE_SERVICE_ROLE_KEY`

### Step 4: Install Dependencies

```bash
cd server
npm install
```

This will install the new Supabase client library.

### Step 5: Start the Server

```bash
npm run dev
```

Or just the backend:
```bash
cd server && npm run dev
```

## 🔄 API Changes

The API endpoints remain the same:

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/analysis/save` - Save analysis
- `GET /api/analysis/history` - Get user's analyses
- `GET /api/analysis/:id` - Get specific analysis
- `DELETE /api/analysis/:id` - Delete analysis

## 🛠️ Troubleshooting

### Connection Error
- Verify `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `.env`
- Check that tables are created in Supabase

### Authentication Error
- Ensure `JWT_SECRET` is set in `.env`
- Check Supabase project is active

### Table Not Found
- Run the SQL commands above in Supabase SQL Editor
- Verify the table names match exactly: `users` and `analyses`

### CORS Issues
- Update `CORS_ORIGIN` in `.env` if frontend URL changes
- Restart the backend server

## 📊 Database Schema

### Users Table
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| username | TEXT | Unique, required |
| email | TEXT | Unique, required |
| password | TEXT | Hashed with bcryptjs |
| created_at | TIMESTAMP | Auto-generated |
| updated_at | TIMESTAMP | Auto-generated |

### Analyses Table
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| user_id | UUID | Foreign key to users |
| code1 | TEXT | First code snippet |
| code2 | TEXT | Second code snippet |
| similarity | NUMERIC | 0-100 percentage |
| details | JSONB | Token/structure similarity & logic match |
| created_at | TIMESTAMP | Auto-generated |
| updated_at | TIMESTAMP | Auto-generated |

## ✨ Key Features

✅ Fully TypeScript with Supabase  
✅ Row-level security for user data privacy  
✅ Automatic timestamps  
✅ Foreign key constraints  
✅ JSONB support for complex details  
✅ Optimized with indexes  

## 🚀 Next Steps

1. ✅ Create Supabase tables
2. ✅ Set environment variables
3. ✅ Install dependencies: `npm install` in server directory
4. ✅ Start backend: `npm run dev`
5. ✅ Test API endpoints
6. ✅ Verify frontend can connect

Need help? Check Supabase docs: https://supabase.com/docs
