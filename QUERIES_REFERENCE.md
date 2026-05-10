# Logic Detective - Complete Queries Reference

## 🗄️ Database Schema (SQL - Supabase)

### 1. Users Table
```sql
CREATE TABLE public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Indexes
CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_username ON public.users(username);
```

### 2. Analyses Table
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

-- Indexes
CREATE INDEX idx_analyses_user_id ON public.analyses(user_id);
CREATE INDEX idx_analyses_created_at ON public.analyses(created_at DESC);
```

---

## 🔍 User Model Queries (Backend)

### Create User
```typescript
// Query Structure
User.create({
  username: string,
  email: string,
  password: string
})

// Supabase Query
supabase
  .from('users')
  .insert({
    username,
    email,
    password: hashedPassword  // bcryptjs hashed
  })
  .select()
  .single()

// Example Request
{
  username: "john_doe",
  email: "john@example.com",
  password: "secure_password_123"
}

// SQL Equivalent
INSERT INTO users (username, email, password)
VALUES ('john_doe', 'john@example.com', '$2a$10$...')
RETURNING *;
```

### Find User by Email
```typescript
// Query Structure
User.findOne({ email: string })

// Supabase Query
supabase
  .from('users')
  .select('*')
  .eq('email', email)
  .single()

// Example Request
{ email: "john@example.com" }

// SQL Equivalent
SELECT * FROM users WHERE email = 'john@example.com' LIMIT 1;
```

### Find User by Username
```typescript
// Query Structure
User.findOne({ username: string })

// Supabase Query
supabase
  .from('users')
  .select('*')
  .eq('username', username)
  .single()

// Example Request
{ username: "john_doe" }

// SQL Equivalent
SELECT * FROM users WHERE username = 'john_doe' LIMIT 1;
```

### Find User by ID
```typescript
// Query Structure
User.findById(id: string)

// Supabase Query
supabase
  .from('users')
  .select('*')
  .eq('id', id)
  .single()

// Example Request
"550e8400-e29b-41d4-a716-446655440000"

// SQL Equivalent
SELECT * FROM users WHERE id = '550e8400-e29b-41d4-a716-446655440000';
```

### Compare Password
```typescript
// Query Structure
User.comparePassword(hashedPassword: string, candidatePassword: string)

// Implementation
bcryptjs.compare(candidatePassword, hashedPassword)
// Returns: boolean (true if match, false otherwise)

// Example
User.comparePassword('$2a$10$...', 'secure_password_123')
// Returns: true
```

---

## 📊 Analysis Model Queries (Backend)

### Create Analysis
```typescript
// Query Structure
Analysis.create({
  userId: string,
  code1: string,
  code2: string,
  similarity: number,
  details: {
    tokenSimilarity: number,
    structureSimilarity: number,
    logicMatch: boolean
  }
})

// Supabase Query
supabase
  .from('analyses')
  .insert({
    user_id: userId,
    code1,
    code2,
    similarity,
    details
  })
  .select()
  .single()

// Example Request
{
  userId: "550e8400-e29b-41d4-a716-446655440000",
  code1: "def hello():\n    print('Hello')",
  code2: "def greet():\n    print('Hi')",
  similarity: 85,
  details: {
    tokenSimilarity: 80,
    structureSimilarity: 90,
    logicMatch: true
  }
}

// SQL Equivalent
INSERT INTO analyses (user_id, code1, code2, similarity, details)
VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  'def hello():\n    print("Hello")',
  'def greet():\n    print("Hi")',
  85,
  '{"tokenSimilarity": 80, "structureSimilarity": 90, "logicMatch": true}'
)
RETURNING *;
```

### Find Analysis by ID
```typescript
// Query Structure
Analysis.findById(id: string)

// Supabase Query
supabase
  .from('analyses')
  .select('*')
  .eq('id', id)
  .single()

// Example Request
"a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6"

// SQL Equivalent
SELECT * FROM analyses WHERE id = 'a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6';
```

### Find Analyses by User ID (with Pagination)
```typescript
// Query Structure
Analysis.findByUserId(userId: string, limit: number = 50, offset: number = 0)

// Supabase Query
supabase
  .from('analyses')
  .select('*')
  .eq('user_id', userId)
  .order('created_at', { ascending: false })
  .range(offset, offset + limit - 1)

// Example Request
userId: "550e8400-e29b-41d4-a716-446655440000"
limit: 50
offset: 0

// SQL Equivalent
SELECT * FROM analyses
WHERE user_id = '550e8400-e29b-41d4-a716-446655440000'
ORDER BY created_at DESC
LIMIT 50 OFFSET 0;
```

### Update Analysis
```typescript
// Query Structure
Analysis.updateById(id: string, updates: Partial<IAnalysis>)

// Supabase Query
supabase
  .from('analyses')
  .update(updates)
  .eq('id', id)
  .select()
  .single()

// Example Request
{
  id: "a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6",
  updates: {
    similarity: 90,
    details: {
      tokenSimilarity: 92,
      structureSimilarity: 88,
      logicMatch: true
    }
  }
}

// SQL Equivalent
UPDATE analyses
SET similarity = 90, details = '{"tokenSimilarity": 92, "structureSimilarity": 88, "logicMatch": true}'
WHERE id = 'a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6'
RETURNING *;
```

### Delete Analysis
```typescript
// Query Structure
Analysis.deleteById(id: string)

// Supabase Query
supabase
  .from('analyses')
  .delete()
  .eq('id', id)

// Example Request
"a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6"

// SQL Equivalent
DELETE FROM analyses WHERE id = 'a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6';
```

---

## 🌐 API Endpoints & Queries

### Authentication Endpoints

#### Register
```
POST /api/auth/register

Request Body:
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "secure_password_123"
}

Response (201):
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "username": "john_doe",
    "email": "john@example.com"
  }
}

Errors:
- 400: Username must be at least 3 characters
- 400: Please provide a valid email
- 400: Password must be at least 6 characters
- 400: Email already in use
- 400: Username already taken
- 500: Registration failed
```

#### Login
```
POST /api/auth/login

Request Body:
{
  "email": "john@example.com",
  "password": "secure_password_123"
}

Response (200):
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "username": "john_doe",
    "email": "john@example.com"
  }
}

Errors:
- 400: Email and password are required
- 401: Invalid credentials
- 500: Login failed
```

### Analysis Endpoints

#### Save Analysis
```
POST /api/analysis/save
Authorization: Bearer <token>

Request Body:
{
  "code1": "def calculate_average(numbers):\n    total = 0\n    for num in numbers:\n        total += num\n    return total / len(numbers)",
  "code2": "def compute_mean(data):\n    s = 0\n    for x in data:\n        s += x\n    return s / len(data)",
  "similarity": 85,
  "details": {
    "tokenSimilarity": 80,
    "structureSimilarity": 90,
    "logicMatch": true
  }
}

Response (201):
{
  "id": "a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6",
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "code1": "def calculate_average...",
  "code2": "def compute_mean...",
  "similarity": 85,
  "details": {
    "tokenSimilarity": 80,
    "structureSimilarity": 90,
    "logicMatch": true
  },
  "created_at": "2026-04-14T10:30:00Z",
  "updated_at": "2026-04-14T10:30:00Z"
}

Errors:
- 400: Code 1 is required
- 400: Code 2 is required
- 400: Similarity must be a number between 0-100
- 401: No token provided
- 500: Failed to save analysis
```

#### Get Analysis History
```
GET /api/analysis/history
Authorization: Bearer <token>

Query Parameters:
- limit: 50 (default)
- offset: 0 (default)

Response (200):
[
  {
    "id": "a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6",
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "code1": "...",
    "code2": "...",
    "similarity": 85,
    "details": {...},
    "created_at": "2026-04-14T10:30:00Z",
    "updated_at": "2026-04-14T10:30:00Z"
  },
  ...
]

Errors:
- 401: No token provided
- 500: Failed to fetch history
```

#### Get Specific Analysis
```
GET /api/analysis/:id
Authorization: Bearer <token>

URL Parameters:
- id: a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6

Response (200):
{
  "id": "a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6",
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "code1": "...",
  "code2": "...",
  "similarity": 85,
  "details": {...},
  "created_at": "2026-04-14T10:30:00Z",
  "updated_at": "2026-04-14T10:30:00Z"
}

Errors:
- 401: No token provided
- 403: Unauthorized (not the owner)
- 404: Analysis not found
- 500: Failed to fetch analysis
```

#### Delete Analysis
```
DELETE /api/analysis/:id
Authorization: Bearer <token>

URL Parameters:
- id: a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6

Response (200):
{
  "message": "Analysis deleted"
}

Errors:
- 401: No token provided
- 403: Unauthorized (not the owner)
- 404: Analysis not found
- 500: Failed to delete analysis
```

---

## 🎨 Frontend API Calls

### API Helper Functions

```typescript
// Base API call function
const apiCall = async <T,>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>>

// Features:
// - Automatically adds Authorization header with JWT token
// - Handles errors gracefully
// - Returns typed responses
```

### Auth API Calls

```typescript
// Register
authAPI.register(email, username, password)
// Endpoint: POST /api/auth/register
// Returns: { token, user }

// Login
authAPI.login(email, password)
// Endpoint: POST /api/auth/login
// Returns: { token, user }

// Logout
authAPI.logout()
// Clears: localStorage authToken and user
```

### Analysis API Calls

```typescript
// Save Analysis
analysisAPI.save(code1, code2, similarity, details)
// Endpoint: POST /api/analysis/save
// Returns: Analysis object with id

// Get History
analysisAPI.getHistory()
// Endpoint: GET /api/analysis/history
// Returns: Array of Analysis objects

// Get by ID
analysisAPI.getById(id)
// Endpoint: GET /api/analysis/:id
// Returns: Single Analysis object

// Delete
analysisAPI.delete(id)
// Endpoint: DELETE /api/analysis/:id
// Returns: { message: "Analysis deleted" }
```

---

## 📋 Complete Request/Response Examples

### Example 1: User Registration Flow

**Request:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "alice_coder",
    "email": "alice@example.com",
    "password": "SecurePass123!"
  }'
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI1NTBlODQwMC1lMjliLTQxZDQtYTcxNi00NDY2NTU0NDAwMDAiLCJpYXQiOjE3MTI1NjAwMDAsImV4cCI6MTcxMzE2NDgwMH0.signature",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "username": "alice_coder",
    "email": "alice@example.com"
  }
}
```

### Example 2: Save Analysis

**Request:**
```bash
curl -X POST http://localhost:5000/api/analysis/save \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "code1": "def sum_list(arr):\n    total = 0\n    for item in arr:\n        total += item\n    return total",
    "code2": "def add_all(numbers):\n    result = 0\n    for n in numbers:\n        result = result + n\n    return result",
    "similarity": 88,
    "details": {
      "tokenSimilarity": 85,
      "structureSimilarity": 91,
      "logicMatch": true
    }
  }'
```

**Response:**
```json
{
  "id": "a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6",
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "code1": "def sum_list(arr):\n    total = 0\n    for item in arr:\n        total += item\n    return total",
  "code2": "def add_all(numbers):\n    result = 0\n    for n in numbers:\n        result = result + n\n    return result",
  "similarity": 88,
  "details": {
    "tokenSimilarity": 85,
    "structureSimilarity": 91,
    "logicMatch": true
  },
  "created_at": "2026-04-14T12:00:00Z",
  "updated_at": "2026-04-14T12:00:00Z"
}
```

### Example 3: Get Analysis History

**Request:**
```bash
curl -X GET http://localhost:5000/api/analysis/history \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Response:**
```json
[
  {
    "id": "a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6",
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "code1": "...",
    "code2": "...",
    "similarity": 88,
    "details": {...},
    "created_at": "2026-04-14T12:00:00Z",
    "updated_at": "2026-04-14T12:00:00Z"
  },
  {
    "id": "b2c3d4e5-f6g7-48h9-i0j1-k2l3m4n5o6p7",
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "code1": "...",
    "code2": "...",
    "similarity": 42,
    "details": {...},
    "created_at": "2026-04-13T15:30:00Z",
    "updated_at": "2026-04-13T15:30:00Z"
  }
]
```

---

## 🔑 Query Parameters & Filters

### Analysis Query Filters
```typescript
// Find by User and Date Range
supabase
  .from('analyses')
  .select('*')
  .eq('user_id', userId)
  .gte('created_at', startDate)
  .lte('created_at', endDate)
  .order('created_at', { ascending: false })

// Find by Similarity Range
supabase
  .from('analyses')
  .select('*')
  .eq('user_id', userId)
  .gte('similarity', minSimilarity)
  .lte('similarity', maxSimilarity)

// Find High Plagiarism
supabase
  .from('analyses')
  .select('*')
  .eq('user_id', userId)
  .gte('similarity', 70)  // >= 70% plagiarism detected
```

---

## ⚡ Performance Optimizations

### Current Indexes
```sql
-- Users table
CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_username ON public.users(username);

-- Analyses table
CREATE INDEX idx_analyses_user_id ON public.analyses(user_id);
CREATE INDEX idx_analyses_created_at ON public.analyses(created_at DESC);
```

### Query Optimization Tips
1. **Pagination**: Use `limit` and `offset` for large result sets
2. **Indexing**: Query on indexed columns for faster lookups
3. **Selection**: Only select needed columns when possible
4. **Sorting**: Order by indexed columns for better performance

---

## 🛡️ Security Considerations

### Authentication
- JWT tokens expire in 7 days
- Passwords hashed with bcryptjs (10 salt rounds)
- Tokens stored in localStorage

### Authorization
- Verify token in middleware for protected routes
- Row-level security on Supabase tables
- Users can only access their own data

### Validation
- Username: 3-50 characters, unique
- Email: valid format, unique
- Password: 6+ characters
- Similarity: 0-100 number
- Code snippets: non-empty strings

---

## 📊 Data Types

### User
```typescript
interface IUser {
  id: string               // UUID
  username: string         // TEXT, unique, 3-50 chars
  email: string           // TEXT, unique, valid email
  password: string        // TEXT, bcryptjs hashed
  created_at: string      // TIMESTAMP
  updated_at: string      // TIMESTAMP
}
```

### Analysis
```typescript
interface IAnalysis {
  id: string              // UUID
  user_id: string         // UUID, references users(id)
  code1: string           // TEXT, non-empty
  code2: string           // TEXT, non-empty
  similarity: number      // NUMERIC, 0-100
  details: {
    tokenSimilarity: number      // 0-100
    structureSimilarity: number  // 0-100
    logicMatch: boolean
  }
  created_at: string      // TIMESTAMP
  updated_at: string      // TIMESTAMP
}
```

---

## 🚀 Testing Queries

### Using curl
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Save Analysis (replace TOKEN)
curl -X POST http://localhost:5000/api/analysis/save \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"code1":"...","code2":"...","similarity":85,"details":{...}}'

# Get History (replace TOKEN)
curl -X GET http://localhost:5000/api/analysis/history \
  -H "Authorization: Bearer TOKEN"
```

### Using Postman/Thunder Client
1. Set Base URL: `http://localhost:5000/api`
2. Add Authorization header: `Bearer <token>`
3. Test each endpoint with example payloads above

---

**Last Updated**: April 14, 2026  
**Database**: Supabase (PostgreSQL)  
**Version**: 1.0 - Supabase Migration
