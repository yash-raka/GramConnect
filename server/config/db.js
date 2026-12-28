/**
 * ============================================================================
 * FILE: server/config/db.js
 * PURPOSE: Establishes and manages the connection to MongoDB Atlas (or any
 *          MongoDB cluster) using Mongoose ODM (Object Data Modeling).
 * ============================================================================
 */

const mongoose = require('mongoose');

/**
 * connectDB - Asynchronously connects the Node.js server to MongoDB Atlas.
 *
 * How it works:
 * 1. Reads MONGO_URI from server/.env (e.g., mongodb+srv://user:pass@cluster.mongodb.net/gramconnect).
 * 2. Opens a Mongoose connection pool to the Atlas cluster.
 * 3. Logs the connected cluster host and database name on success.
 * 4. If connection fails (missing URI, wrong password, or IP not whitelisted
 *    in Atlas Network Access), logs a clear diagnostic tip and exits.
 */
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri || mongoUri.includes('<username>') || mongoUri.includes('<password>')) {
      throw new Error(
        'MONGO_URI in server/.env is missing or still contains placeholder credentials. Replace it with your MongoDB Atlas connection string.'
      );
    }

    const conn = await mongoose.connect(mongoUri);

    console.log(`[MongoDB Atlas] Connected successfully to host: ${conn.connection.host}`);
    console.log(`[MongoDB Atlas] Active database: ${conn.connection.name}`);
  } catch (error) {
    console.error(`[MongoDB Atlas] Connection Error: ${error.message}`);
    console.error(
      '[MongoDB Atlas] Tip: Verify your MONGO_URI in server/.env and ensure your IP is whitelisted in Atlas Network Access (0.0.0.0/0 for dev).'
    );
    process.exit(1);
  }
};

module.exports = connectDB;
