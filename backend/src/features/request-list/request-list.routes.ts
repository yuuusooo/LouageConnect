import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth';
import { notImplemented } from '../../shared/errors';

// US04 — Suivre ses demandes et leur statut
// Owner: BEN GHEZAIL Rayen · Spec: docs/user-stories/US04-request-list.md
// Replace each notImplemented(...) with the real handler. Put SQL / business rules in a
// request-list.service.ts next to this file if the handler grows.
export const requestListRouter = Router();

requestListRouter.get('/requests/mine', authenticate, requireRole('passenger'), notImplemented('US04'));
