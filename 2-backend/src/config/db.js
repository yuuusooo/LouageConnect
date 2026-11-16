const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'louageconnect',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: 'local'
});

async function testConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    console.log(`[MySQL] Connecté à la base "${process.env.DB_NAME || 'louageconnect'}"`);
  } finally {
    connection.release();
  }
}

module.exports = {
  pool,
  testConnection
};