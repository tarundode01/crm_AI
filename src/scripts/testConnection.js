require('dotenv').config();
const mongoose = require('mongoose');

async function testConnection() {
  console.log('[Test] Connecting to MongoDB Atlas...');
  console.log('[Test] Target URI:', process.env.MONGO_URI ? process.env.MONGO_URI.replace(/:([^:@]+)@/, ':****@') : 'UNDEFINED');
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
      family: 4
    });
    console.log('[Test SUCCESS] Connected to MongoDB Atlas:', conn.connection.host);
    console.log('[Test SUCCESS] Database Name:', conn.connection.name);
    await mongoose.disconnect();
    console.log('[Test SUCCESS] Disconnected cleanly.');
    process.exit(0);
  } catch (err) {
    console.error('[Test FAILED] Connection error:', err.message);
    process.exit(1);
  }
}

testConnection();
