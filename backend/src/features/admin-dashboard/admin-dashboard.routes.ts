import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth';
import { notImplemented } from '../../shared/errors';

// US12 — Suivre l’activité depuis un tableau de bord
// Owner: OUREGHI Elaa · Spec: docs/user-stories/US12-admin-dashboard.md
// Replace each notImplemented(...) with the real handler. Put SQL / business rules in a
// admin-dashboard.service.ts next to this file if the handler grows.
export const adminDashboardRouter = Router();

adminDashboardRouter.get('/admin/stats', authenticate, requireRole('admin'), notImplemented('US12'));
