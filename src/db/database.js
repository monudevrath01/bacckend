import mongoose from 'mongoose';

let isMongoConnected = false;

export async function initDatabase(uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smart-task-queue') {
  if (mongoose.connection.readyState === 1) {
    isMongoConnected = true;
    return mongoose.connection;
  }

  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    isMongoConnected = true;
    return conn.connection;
  } catch (error) {
    console.warn(`MongoDB Connection Warning (${error.message}). Running server with In-Memory storage fallback.`);
    isMongoConnected = false;
    return null;
  }
}

export function isDbConnected() {
  return isMongoConnected && mongoose.connection.readyState === 1;
}

export async function closeDb() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isMongoConnected = false;
    console.log('MongoDB Disconnected');
  }
}
