const dns = require('dns');
const mongoose = require('mongoose');

// Some Windows/corporate DNS resolvers reject SRV lookups required by mongodb+srv.
dns.setServers(['8.8.8.8', '1.1.1.1']);

mongoose.connection.on('error', (error) => {
  console.error('[mongoose connection error]', {
    name: error.name,
    message: error.message,
    stack: error.stack,
  });
});

mongoose.connection.on('disconnected', () => {
  console.warn('[mongoose] disconnected from MongoDB');
});

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    console.log('MongoDB already connected');
    return mongoose.connection;
  }

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB connected: ${conn.connection.host} (${conn.connection.name})`);
    return conn;
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    throw error;
  }
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState === 0) {
    return;
  }

  await mongoose.connection.close(false);
  console.log('MongoDB connection closed');
};

module.exports = connectDB;
module.exports.disconnectDB = disconnectDB;
