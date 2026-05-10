# 🚀 MongoDB Setup Guide for Logic Detective

## ✅ What's Been Set Up

Your project now has a **full-stack architecture** with:
- **Backend**: Express.js server with MongoDB integration
- **Frontend**: React app with API client
- **Authentication**: JWT-based user login/registration
- **Database**: User accounts & analysis history storage

## 📋 Setup Steps

### Step 1: Get Your MongoDB Password

From the MongoDB Atlas setup screen, copy your database password (the one shown in the screenshot).

### Step 2: Create `.env` File

**DO NOT skip this step!** Create a `.env` file in your project root with your actual credentials:

```bash
# Your .env file (add your actual password)
MONGODB_URI=mongodb+srv://kavyachowdary643_db_user:<db_password>@cluster0.oninavk.mongodb.net/logic-detective
DB_PASSWORD=your_actual_password_here
JWT_SECRET=your_super_secret_jwt_key_change_this!
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:8080
```

⚠️ **Important**: 
- Replace `<db_password>` with your actual MongoDB password
- Replace `DB_PASSWORD` value with the same password
- Generate a random string for `JWT_SECRET` (e.g., use: `openssl rand -base64 32`)
- **Never commit `.env` file to Git** - it's in `.gitignore`

### Step 3: Install Dependencies

```bash
# Install frontend dependencies (if not done)
npm install

# Install backend dependencies
npm run setup-backend
```

Or manually:
```bash
cd server
npm install
```

### Step 4: Run the Project

**Option A: Run Both Frontend + Backend Together**
```bash
npm run dev:full
```
This opens:
- Frontend: `http://localhost:8080`
- Backend: `http://localhost:5000`

**Option B: Run Separately**

Terminal 1 (Frontend):
```bash
npm run dev
```

Terminal 2 (Backend):
```bash
npm run server
```

## 🧪 Test the Connection

1. Open your browser at `http://localhost:8080`
2. Backend should be running at `http://localhost:5000/api/health`
3. Test the API:
   ```bash
   curl http://localhost:5000/api/health
   ```
   Should return: `{"status":"ok"}`

## 🔐 Security Checklist

- [ ] `.env` file created with real credentials
- [ ] `.env` is in `.gitignore` (prevent accidental commits)
- [ ] JWT_SECRET is strong and random
- [ ] MongoDB IP whitelist includes your machine (done automatically)
- [ ] No credentials in code or commits

## 📁 Project Structure

```
logic-detective/
├── src/                    # Frontend React app
│   ├── lib/
│   │   └── api.ts         # API client for backend
│   ├── hooks/
│   │   └── useAuth.ts     # Auth hook
│   └── ...
├── server/                 # Backend Express app
│   ├── src/
│   │   ├── index.ts       # Main server file
│   │   ├── db.ts          # MongoDB connection
│   │   ├── models/        # Database schemas
│   │   ├── routes/        # API endpoints
│   │   └── middleware/    # Auth middleware
│   ├── package.json
│   └── README.md
├── .env                    # ← Create this (your credentials)
├── .env.example            # ← Template (reference only)
└── .env.local              # Frontend API URL config
```

## 🛠️ Available Commands

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start frontend only |
| `npm run server` | Start backend only |
| `npm run dev:full` | Start both concurrently |
| `npm run build` | Build frontend for production |
| `npm run setup-backend` | Install backend dependencies |

## 📚 API Endpoints

All authenticated endpoints require: `Authorization: Bearer <token>`

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login

### Analysis (Requires Auth)
- `POST /api/analysis/save` - Save comparison result
- `GET /api/analysis/history` - Get all your analyses
- `GET /api/analysis/:id` - Get specific analysis
- `DELETE /api/analysis/:id` - Delete analysis

## ❓ Troubleshooting

### "Connection refused" on port 5000
- Backend might not be running
- Check: `npm run server` works
- Verify PORT in `.env`

### "MONGODB_URI is not defined"
- `.env` file missing or not read
- Ensure `.env` is in project root (not in `server/`)
- Restart the backend after creating `.env`

### "Invalid credentials"
- Wrong MongoDB password in `.env`
- Check password matches MongoDB Atlas exactly
- No extra spaces or special characters

### Port already in use
- Change `PORT` in `.env` (e.g., `PORT=5001`)
- Or kill process: `lsof -ti :5000 | xargs kill -9`

## 🎯 Next Steps

1. **Implement Auth UI** - Add login/register pages
2. **Save Analysis Results** - Call `/api/analysis/save` when comparing code
3. **Display History** - Fetch `/api/analysis/history` to show past comparisons
4. **User Profile** - Show logged-in user info
5. **Deploy** - Push to production (Vercel, Railway, etc.)

## 📖 References

- [Express.js Docs](https://expressjs.com/)
- [MongoDB Atlas Docs](https://docs.atlas.mongodb.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [JWT Authentication](https://jwt.io/)

---

**Need Help?** Check server logs in terminal for detailed error messages.
