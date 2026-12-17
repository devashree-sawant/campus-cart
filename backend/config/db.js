import mongoose from 'mongoose';
import { env } from './env.js';

// Avoid hanging queries when MongoDB is not configured/connected yet
mongoose.set('bufferCommands', false);

const dbStatus = {
  configured: Boolean(env.mongoUri),
  connected: false,
  error: null,
};

export async function connectDB() {
  if (!env.mongoUri) {
    dbStatus.configured = false;
    dbStatus.connected = false;
    dbStatus.error =
      'MONGODB_URI is not configured in environment variables.';
    console.warn(`[DB] ${dbStatus.error}`);
    return false;
  }

  dbStatus.configured = true;

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 8000,
    });
    dbStatus.connected = mongoose.connection.readyState === 1;
    dbStatus.error = null;
    console.log(`[DB] Connected to MongoDB Atlas (${mongoose.connection.name})`);
    return true;
  } catch (err) {
    dbStatus.connected = false;
    dbStatus.error = err.message;
    console.error(`[DB] MongoDB connection failed: ${err.message}`);
    return false;
  }
}

export function getDBStatus() {
  return {
    configured: dbStatus.configured,
    connected: mongoose.connection.readyState === 1,
    error: dbStatus.error,
  };
}
