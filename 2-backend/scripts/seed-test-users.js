const bcrypt = require('bcryptjs');
const { pool } = require('../src/config/db');

const USERS = [
  { fullName: 'Amine Trabelsi', email: 'passager@test.tn', password: 'passager123', role: 'passenger' },
  { fullName: 'Karim Ben Salah', email: 'chauffeur1@test.tn', password: 'chauffeur123', role: 'driver', destination: 'Béja' },
  { fullName: 'Sami Gharbi', email: 'chauffeur2@test.tn', password: 'chauffeur123', role: 'driver', destination: 'Bizerte' },
  { fullName: 'Administrateur', email: 'admin@test.tn', password: 'admin123', role: 'admin' }
];

async function main() {
  for (const u of USERS) {
    const hash = await bcrypt.hash(u.password, 10);
    await pool.execute(
      `INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE full_name = ?, password_hash = ?, role = ?`,
      [u.fullName, u.email, hash, u.role, u.fullName, hash, u.role]
    );
    if (u.role === 'driver') {
      const [[user]] = await pool.execute('SELECT id FROM users WHERE email = ?', [u.email]);
      const [[dest]] = await pool.execute('SELECT id FROM destinations WHERE name = ?', [u.destination]);
      await pool.execute(
        `INSERT INTO driver_routes (driver_id, destination_id) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE destination_id = ?`,
        [user.id, dest.id, dest.id]
      );
    }
    console.log(`OK  ${u.email}`);
  }
  await pool.end();
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});