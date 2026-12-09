import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { Server } from 'socket.io';
import { ApiError } from './utils/ApiError.js';
import { env } from './config/env.js';
import { connectDB, getDBStatus } from './config/db.js';
import { getCloudinaryStatus } from './config/cloudinary.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import { registerSocketHandlers } from './socket/socketHandler.js';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import listingRoutes from './routes/listingRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import wantedRoutes from './routes/wantedRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import exchangeRoutes from './routes/exchangeRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const app = express();
const server = http.createServer(app);

// Trust Render's reverse proxy for accurate client IPs in rate limiting
app.set('trust proxy', 1);

// Secure CORS configuration allowing configured frontend origins
const corsOptions = {
  origin(origin, callback) {
    if (!origin || env.clientUrls.includes(origin)) {
      return callback(null, true);
    }
    return callback(new ApiError(403, `CORS policy blocked origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

const io = new Server(server, {
  cors: corsOptions,
});
app.set('io', io);
registerSocketHandlers(io);

// Security & request parsing middleware
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/api', apiLimiter);

// Root & honest health-check endpoints
app.get('/', (req, res) => {
  res.json({
    name: 'Campus Cart API',
    status: 'running',
    healthEndpoint: '/api/health',
  });
});

app.get('/api/health', (req, res) => {
  const database = getDBStatus();
  const cloudinary = getCloudinaryStatus();

  res.status(200).json({
    status: 'ok',
    message: 'Campus Cart backend is healthy',
    services: {
      database,
      cloudinary,
      jwtConfigured: Boolean(env.jwtSecret),
    },
    timestamp: new Date().toISOString(),
  });
});

// Modular API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/wanted', wantedRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/exchanges', exchangeRoutes);
app.use('/api/admin', adminRoutes);

// 404 & centralized error handler
app.use(notFound);
app.use(errorHandler);

async function startServer() {
  await connectDB();

  server.listen(env.port, '0.0.0.0', () => {
    console.log(`Campus Cart backend listening on http://0.0.0.0:${env.port}`);
  });
}

startServer();
