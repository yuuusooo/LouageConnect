import mysql from 'mysql2/promise';
import { config } from '../config';

// The pool connects lazily: importing this file never requires a running database.
// DATE / TIME columns come back as strings ('2026-11-18', '16:30:00').
export const pool = mysql.createPool({
  ...config.db,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
  namedPlaceholders: true,
});
