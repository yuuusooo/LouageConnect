import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth';
import { notImplemented } from '../../shared/errors';

// US08 — Accepter une proposition et confirmer le trajet
// Owner: OUREGHI Elaa · Spec: docs/user-stories/US08-proposal-accept.md
// Replace each notImplemented(...) with the real handler. Put SQL / business rules in a
// proposal-accept.service.ts next to this file if the handler grows.
export const proposalAcceptRouter = Router();

proposalAcceptRouter.post('/proposals/:id/accept', authenticate, requireRole('passenger'), notImplemented('US08'));
