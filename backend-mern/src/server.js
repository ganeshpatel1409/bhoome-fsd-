import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import { connectDB } from './config/db.js';
import { seedDatabase } from './seed.js';

import authRoutes from './routes/auth.js';
import parcelRoutes from './routes/parcels.js';
import workflowRoutes from './routes/workflows.js';
import adminRoutes from './routes/admin.js';
import gisRoutes from './routes/gis.js';
import departmentRoutes from './routes/departments.js';
import applicationRoutes from './routes/applications.js';

const app = express();
const PORT = parseInt(process.env.PORT || '8000', 10);

app.set('trust proxy', 1);

const envOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...envOrigins,
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(cleanOrigin) || cleanOrigin.endsWith('.vercel.app')) {
        return callback(null, true);
      }
      return callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());

// API v1 Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/parcels', parcelRoutes);
app.use('/api/v1/workflows', workflowRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/gis', gisRoutes);
app.use('/api/v1/applications', applicationRoutes);
app.use('/api/v1', departmentRoutes);
app.use('/api', departmentRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Bhoome MERN API is running' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', stack: 'MERN (Express + MongoDB)' });
});

// Centralized error handler
app.use((err, req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    detail: err.message || 'Internal Server Error',
  });
});

async function start() {
  await connectDB();
  await seedDatabase();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bhoome MERN Express server listening on http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start MERN server:', err);
  process.exit(1);
});
