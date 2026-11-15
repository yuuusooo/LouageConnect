import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth';
import { notImplemented } from '../../shared/errors';

// US13 — Annuler une proposition de départ
// Owner: BOUDHIR Med Youssef · Spec: docs/user-stories/US13-proposal-cancel.md
// Replace each notImplemented(...) with the real handler. Put SQL / business rules in a
// proposal-cancel.service.ts next to this file if the handler grows.
export const proposalCancelRouter = Router();

proposalCancelRouter.patch('/proposals/:id/cancel', authenticate, requireRole('driver'), notImplemented('US13'));
