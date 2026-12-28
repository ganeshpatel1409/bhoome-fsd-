import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connect to MongoDB using MONGO_URI, falling back to an in-memory MongoDB
 * server if no local/remote MongoDB instance is reachable.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bhoome_db';

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
    console.log(`Connected to MongoDB at ${uri}`);
    return { usingMemoryServer: false };
  } catch (err) {
    console.warn(`Could not connect to MongoDB (${uri}): ${err.message}`);
    console.log('Starting in-memory MongoDB server fallback...');
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log(`Connected to in-memory MongoDB at ${memUri}`);
    return { usingMemoryServer: true };
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
