import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth';
import { notImplemented } from '../../shared/errors';

// US07 — Consulter les propositions reçues
// Owner: KORTAS Salsabil · Spec: docs/user-stories/US07-proposal-list.md
// Replace each notImplemented(...) with the real handler. Put SQL / business rules in a
// proposal-list.service.ts next to this file if the handler grows.
export const proposalListRouter = Router();

proposalListRouter.get('/requests/:id/proposals', authenticate, requireRole('passenger'), notImplemented('US07'));
