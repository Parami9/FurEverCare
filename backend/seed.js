// Run once to create the default admin account
// Usage: node seed.js

require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool   = require('./config/db');

(async () => {
  const email    = 'admin@furevercare.com';
  const password = 'Admin@123';
  const name     = 'FurEverCare Admin';

  const hashed = await bcrypt.hash(password, 10);
  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);

  if (existing.length > 0) {
    console.log('Admin account already exists.');
  } else {
    await pool.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')",
      [name, email, hashed]
    );
    console.log('Admin account created.');
    console.log('  Email   :', email);
    console.log('  Password:', password);
  }
  process.exit(0);
})();
