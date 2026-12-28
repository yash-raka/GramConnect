/**
 * ============================================================================
 * FILE: server/api/index.js
 * PURPOSE: Vercel Serverless Function entry point for the GramConnect Express API.
 *          Caches the MongoDB Atlas connection across warm serverless invocations
 *          and runs default demo user seeding once per cold start.
 * ============================================================================
 */

const mongoose = require('mongoose');
const app = require('../app');
const connectDB = require('../config/db');
const { seedDefaultUsers } = require('../services/seedService');

let isSeeded = false;

module.exports = async (req, res) => {
  // Re-use existing MongoDB Atlas connection on warm invocations
  if (mongoose.connection.readyState !== 1) {
    await connectDB();
  }

  if (!isSeeded) {
    await seedDefaultUsers();
    isSeeded = true;
  }

  return app(req, res);
};
