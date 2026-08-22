const mongoose = require("mongoose");

// Centralizing the connection means server.js stays declarative,
// and we get one place to add retry/logging logic later.
async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`);
    // Fail fast: a summarizer with a broken DB shouldn't limp along
    // half-working, since document history depends on it.
    process.exit(1);
  }
}

module.exports = connectDB;
