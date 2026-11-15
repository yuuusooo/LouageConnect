import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth';
import { notImplemented } from '../../shared/errors';

// US05 — Consulter les demandes correspondant à ses destinations
// Owner: FERCHICHI Rayen · Spec: docs/user-stories/US05-driver-requests.md
// Replace each notImplemented(...) with the real handler. Put SQL / business rules in a
// driver-requests.service.ts next to this file if the handler grows.
export const driverRequestsRouter = Router();

driverRequestsRouter.get('/driver/requests', authenticate, requireRole('driver'), notImplemented('US05'));
