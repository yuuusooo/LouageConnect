// Prints a JWT for a seeded account, so you can call the API (Postman, curl) before login (US02) exists.
//   npm run dev:token -- passenger        # passager1@louage.tn
//   npm run dev:token -- driver           # chauffeur1@louage.tn
//   npm run dev:token -- admin            # admin@louage.tn
//   npm run dev:token -- chauffeur2@louage.tn
import type { RowDataPacket } from 'mysql2/promise';
import { pool } from '../db/pool';
import { signToken } from '../middleware/auth';

const shortcuts: Record<string, string> = {
  passenger: 'passager1@louage.tn',
  driver: 'chauffeur1@louage.tn',
  admin: 'admin@louage.tn',
};
const arg = process.argv[2] ?? 'passenger';
const email = shortcuts[arg] ?? arg;

const [rows] = await pool.query<RowDataPacket[]>('SELECT id, role FROM users WHERE email = ?', [email]);
if (rows.length === 0) {
  console.error(`Aucun compte ${email}. Lancer d'abord : npm run db:reset`);
  process.exitCode = 1;
} else {
  console.log(signToken({ id: rows[0].id, role: rows[0].role }));
  console.error(`(token pour ${email}, valable 8 h)`);
}
await pool.end();
