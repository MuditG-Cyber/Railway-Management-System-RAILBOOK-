const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Try connecting to the local MongoDB instance with a short timeout
    const conn = await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 2000 });
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.log(`⚠️ Local MongoDB connection failed or not installed. Starting zero-setup in-memory database...`);
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    
    // Override env variable so seed.js uses the memory server
    process.env.MONGO_URI = uri;
    
    await mongoose.connect(uri);
    console.log(`✅ In-memory MongoDB connected: ${uri}`);
    
    // Auto-seed data so login works instantly
    console.log('⏳ Seeding demo data into memory database...');
    const seed = require('../seed');
    await seed();
  }
};

module.exports = connectDB;
