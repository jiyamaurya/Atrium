import mongoose from 'mongoose';
import { seedInMemoryStore } from '../utils/inMemoryStore.js';

let usingInMemory = false;

export const memoryStore = {
  users: [],
  tasks: [],
  timetable: [],
  attendance: [],
  notices: [],
  notes: [],
};

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    usingInMemory = true;
    console.log('[db] No MONGODB_URI found — using in-memory store (data resets on restart).');
    seedInMemoryStore(memoryStore);
    return;
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    usingInMemory = false;
    console.log('[db] MongoDB connected.');
  } catch (err) {
    console.warn('[db] MongoDB connection failed, falling back to in-memory store:', err.message);
    usingInMemory = true;
    seedInMemoryStore(memoryStore);
  }
}

export function isInMemory() {
  return usingInMemory || !process.env.MONGODB_URI || mongoose.connection.readyState !== 1;
}