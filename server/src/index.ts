import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './db.js';
import authRoutes from './routes/auth.js';
import analysisRoutes from './routes/analysis.js';

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration - accept multiple frontend origins for development
const allowedOrigins = [
  'http://localhost:8080',
  'http://localhost:8081',
  'http://localhost:3000',
  'http://127.0.0.1:8080',
  'http://127.0.0.1:8081',
  'http://192.168.1.7:8080',
  'http://192.168.1.7:8081',
];

// Middleware
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl requests, etc)
      if (!origin) return callback(null, true);
      
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);
app.use(express.json());

// Connect to Supabase
await connectDB();

// Root route
app.get('/', (req, res) => {
  res.json({
    name: 'Logic Detective API',
    version: '1.0.0',
    status: 'running',
    message: 'Use the frontend at http://localhost:8080 or http://localhost:8081',
    endpoints: {
      auth: '/api/auth/register, /api/auth/login',
      analysis: '/api/analysis/save, /api/analysis/history, /api/analysis/:id',
      health: '/api/health'
    }
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/analysis', analysisRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`✓ Server running on http://localhost:${PORT}`);
});
