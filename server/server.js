/**
 * ============================================================================
 * FILE: server/server.js
 * PURPOSE: Application bootstrapper. Connects to MongoDB Atlas, seeds default
 *          demo Citizen/Admin accounts if missing, starts the 7-day escalation
 *          cron job, and begins listening on PORT.
 * ============================================================================
 */

require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');
const { startEscalationJob } = require('./jobs/escalationJob');
const { seedDefaultUsers } = require('./services/seedService');

const PORT = process.env.PORT || 5000;

connectDB().then(async () => {
  await seedDefaultUsers();
  startEscalationJob();

  app.listen(PORT, () => {
    console.log(`[Server] GramConnect MERN API running on http://localhost:${PORT}`);
    console.log(`[Server] Health check: http://localhost:${PORT}/api/health`);
  });
});
