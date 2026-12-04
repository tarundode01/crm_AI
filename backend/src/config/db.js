const mongoose = require('mongoose');

/**
 * MongoDB Atlas Connection with Connection Caching & Pooling
 * Serverless-safe (Vercel): reuses cached connection across warm invocations
 * and safely handles cold starts without crashing the runtime.
 */
let cached = global.__mongooseCache;
if (!cached) {
  cached = global.__mongooseCache = { conn: null, promise: null };
}

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI environment variable is not configured.');
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    const isServerless = Boolean(process.env.VERCEL);
    const maxPoolSize = isServerless ? 10 : parseInt(process.env.MAX_POOL_SIZE || '100', 10);
    const minPoolSize = isServerless ? 1 : parseInt(process.env.MIN_POOL_SIZE || '20', 10);

    cached.promise = mongoose
      .connect(process.env.MONGO_URI, {
        maxPoolSize,
        minPoolSize,
        socketTimeoutMS: 45000,
        serverSelectionTimeoutMS: 10000,
        family: 4 // Use IPv4, skip IPv6 refinement
      })
      .then((conn) => {
        console.log(`[Database] MongoDB Atlas Connected: ${conn.connection.host} (DB: ${conn.connection.name})`);
        return conn;
      })
      .catch((error) => {
        cached.promise = null;
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    console.error(`[Database Error] Connection Failed: ${error.message}`);
    if (!process.env.VERCEL && require.main === module) {
      process.exit(1);
    }
    throw error;
  }
};

module.exports = connectDB;
