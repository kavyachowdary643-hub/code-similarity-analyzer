# Logic Detective Backend

Backend server for Logic Detective with MongoDB integration.

## Setup

1. **Install dependencies**:
   ```bash
   cd server
   npm install
   ```

2. **Configure environment**:
   - Copy `.env.example` to `.env` in the project root
   - Update with your MongoDB credentials:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxx.mongodb.net/
   DB_PASSWORD=your_actual_password
   JWT_SECRET=your_secure_jwt_secret
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```
   Server starts at `http://localhost:5000`

## Environment Variables

Required variables in `.env`:
- `MONGODB_URI` - MongoDB connection string
- `DB_PASSWORD` - Your MongoDB password (separate for security)
- `JWT_SECRET` - Secret for JWT token signing
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)
- `CORS_ORIGIN` - Frontend URL for CORS

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Analysis
- `POST /api/analysis/save` - Save code analysis result (requires auth)
- `GET /api/analysis/history` - Get analysis history (requires auth)
- `GET /api/analysis/:id` - Get specific analysis (requires auth)
- `DELETE /api/analysis/:id` - Delete analysis (requires auth)

## Security Notes

- **Never commit `.env` file** - It contains sensitive credentials
- Passwords are hashed with bcryptjs before storage
- JWT tokens expire in 7 days
- All analysis endpoints require authentication
- Users can only access their own analysis history
