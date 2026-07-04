import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB(): Promise<void> {
  const maxRetries = 5;
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      await mongoose.connect(env.MONGODB_URI);
      console.log('✅ MongoDB connected');
      return;
    } catch (err) {
      attempt++;
      console.error(`MongoDB connection attempt ${attempt}/${maxRetries} failed:`, err);
      if (attempt < maxRetries) await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }

  console.error('❌ MongoDB connection failed after max retries. Exiting.');
  process.exit(1);
}
