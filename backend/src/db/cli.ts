// Usage: npm run db:init | db:seed | db:reset
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import mysql, { type Connection, type RowDataPacket } from 'mysql2/promise';
import { config } from '../config';

const dir = path.dirname(fileURLToPath(import.meta.url));
const readSql = (file: string) => fs.readFile(path.join(dir, file), 'utf8');

export const DEMO_PASSWORD = 'Password123!';

async function connect(): Promise<Connection> {
  const { database, ...server } = config.db;
  const admin = await mysql.createConnection(server);
  await admin.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4`);
  await admin.end();
  return mysql.createConnection({ ...config.db, multipleStatements: true });
}

async function init(conn: Connection) {
  await conn.query(await readSql('schema.sql'));
  await conn.query(await readSql('seed.sql'));
  console.log('Schéma créé, stations préchargées.');
}

async function reset(conn: Connection) {
  await conn.query('SET FOREIGN_KEY_CHECKS = 0');
  await conn.query('DROP TABLE IF EXISTS proposals, trip_requests, driver_destinations, stations, users');
  await conn.query('SET FOREIGN_KEY_CHECKS = 1');
  await init(conn);
}

async function scalar(conn: Connection, sql: string, params: unknown[]): Promise<number> {
  const [rows] = await conn.query<RowDataPacket[]>(sql, params);
  return rows[0].id as number;
}

/** Demo / test data, so every member can work before the other features exist. */
async function seed(conn: Connection) {
  const [existing] = await conn.query<RowDataPacket[]>('SELECT id FROM users LIMIT 1');
  if (existing.length > 0) {
    console.log('Des utilisateurs existent déjà : seed ignoré (utiliser npm run db:reset).');
    return;
  }
  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
  await conn.query('INSERT INTO users (role, name, email, password_hash) VALUES ?', [
    [
      ['admin', 'Admin', 'admin@louage.tn', hash],
      ['passenger', 'Passager Un', 'passager1@louage.tn', hash],
      ['passenger', 'Passager Deux', 'passager2@louage.tn', hash],
      ['driver', 'Chauffeur Un', 'chauffeur1@louage.tn', hash],
      ['driver', 'Chauffeur Deux', 'chauffeur2@louage.tn', hash],
    ],
  ]);
  const user = (email: string) => scalar(conn, 'SELECT id FROM users WHERE email = ?', [email]);
  const station = (name: string) => scalar(conn, 'SELECT id FROM stations WHERE name = ?', [name]);

  const [p1, p2, d1, d2] = await Promise.all([
    user('passager1@louage.tn'),
    user('passager2@louage.tn'),
    user('chauffeur1@louage.tn'),
    user('chauffeur2@louage.tn'),
  ]);
  const [saadoun, alioua, beja, jendouba, sousse] = await Promise.all(
    ['Bab Saadoun', 'Bab Alioua', 'Béja', 'Jendouba', 'Sousse'].map(station),
  );

  await conn.query('INSERT INTO driver_destinations (driver_id, station_id) VALUES ?', [
    [
      [d1, beja],
      [d1, jendouba],
      [d2, sousse],
      [d2, beja],
    ],
  ]);

  // Request A: still waiting (driver features US05 / US06 can start from it).
  await conn.query(
    `INSERT INTO trip_requests (passenger_id, origin_station_id, destination_station_id, travel_date, travel_time, passengers_count, status)
     VALUES (?, ?, ?, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '16:30:00', 2, 'PENDING')`,
    [p1, saadoun, beja],
  );
  // Request B: already has a proposal (US07 / US08 / US09 can start from it).
  const [b] = await conn.query<mysql.ResultSetHeader>(
    `INSERT INTO trip_requests (passenger_id, origin_station_id, destination_station_id, travel_date, travel_time, passengers_count, status)
     VALUES (?, ?, ?, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '08:00:00', 1, 'PROPOSED')`,
    [p2, alioua, sousse],
  );
  await conn.query(
    `INSERT INTO proposals (request_id, driver_id, departure_time, available_seats, status) VALUES (?, ?, '08:30:00', 3, 'PENDING')`,
    [b.insertId, d2],
  );
  console.log(`Données de démo créées. Mot de passe de tous les comptes : ${DEMO_PASSWORD}`);
  console.log('Comptes : admin@louage.tn, passager1@louage.tn, passager2@louage.tn, chauffeur1@louage.tn, chauffeur2@louage.tn');
}

const commands = { init, seed, reset: async (c: Connection) => { await reset(c); await seed(c); } };
const name = process.argv[2] as keyof typeof commands;

if (!commands[name]) {
  console.error('Usage: tsx src/db/cli.ts <init|seed|reset>');
  process.exit(1);
}
const conn = await connect();
try {
  await commands[name](conn);
} finally {
  await conn.end();
}
