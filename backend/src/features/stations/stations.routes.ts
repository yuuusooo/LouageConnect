import { Router } from 'express';
import type { RowDataPacket } from 'mysql2/promise';
import { pool } from '../../db/pool';
import type { StationRow } from '../../db/types';
import { authenticate } from '../../middleware/auth';

// Shared by the sign-up, request and departure forms. Not tied to a user story.
export const stationsRouter = Router();

stationsRouter.get('/stations', authenticate, async (_req, res) => {
  const [rows] = await pool.query<(StationRow & RowDataPacket)[]>(
    'SELECT id, name FROM stations ORDER BY name',
  );
  res.json(rows);
});
