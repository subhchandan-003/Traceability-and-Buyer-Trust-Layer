const mongoose = require('mongoose');
const { mongoUri } = require('./env');

const connectDB = async () => {
  try {
    // Try connecting to the configured MongoDB URI first
    const conn = await mongoose.connect(mongoUri, {
      retryWrites: true,
      w: 'majority',
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    console.log(`✓  MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.log('⚠  External MongoDB unavailable, starting in-memory server...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      const memUri = mongod.getUri();
      const conn = await mongoose.connect(memUri);
      console.log(`✓  MongoDB in-memory connected: ${conn.connection.host}`);
      // Store reference so it can be stopped later if needed
      process.on('SIGINT', async () => {
        await mongod.stop();
        process.exit(0);
      });
    } catch (memErr) {
      console.error('✗  MongoDB connection error:', err.message);
      console.error('✗  In-memory fallback also failed:', memErr.message);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
