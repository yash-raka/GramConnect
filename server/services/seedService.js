/**
 * ============================================================================
 * FILE: server/services/seedService.js
 * PURPOSE: Seeds default demo Citizen and Admin accounts in MongoDB Atlas on
 *          first startup if they do not already exist, enabling instant local
 *          and evaluator testing without manual database setup.
 * ============================================================================
 */

const User = require('../models/User');

async function seedDefaultUsers() {
  try {
    // 1. Ensure Demo Citizen exists
    const citizenExists = await User.findOne({ email: 'citizen@gramconnect.in' });
    if (!citizenExists) {
      await User.create({
        name: 'Ramesh Verma',
        email: 'citizen@gramconnect.in',
        phoneNumber: '9876543210',
        password: 'Citizen@123',
        role: 'citizen',
        village: 'Rampur Gram Panchayat',
        ward: 'Ward 4',
      });
      console.log('[Seed] Created demo citizen: citizen@gramconnect.in / Citizen@123');
    }

    // 2. Ensure Demo Panchayat Admin exists
    const adminExists = await User.findOne({ email: 'admin@gramconnect.in' });
    if (!adminExists) {
      await User.create({
        name: 'Sarpanch Anita Sharma',
        email: 'admin@gramconnect.in',
        phoneNumber: '9000011111',
        password: 'Admin@123',
        role: 'admin',
        village: 'Rampur Gram Panchayat',
        department: 'Gram Panchayat Secretariat',
      });
      console.log('[Seed] Created demo admin: admin@gramconnect.in / Admin@123');
    }
  } catch (error) {
    console.warn('[Seed] Skipped default user seeding:', error.message);
  }
}

module.exports = { seedDefaultUsers };
