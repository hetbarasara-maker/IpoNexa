const mongoose = require('mongoose');

/**
 * Connect to MongoDB using MONGO_URI from environment variables.
 * Compatible with local MongoDB Compass and MongoDB Atlas.
 */
const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ipo_nexa';
  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    const isHosted = Boolean(
      process.env.VERCEL || process.env.RENDER || process.env.NODE_ENV === 'production'
    );
    if (!isHosted) {
      process.exit(1);
    }
  }
};

module.exports = connectDB;
