import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth';
import { notImplemented } from '../../shared/errors';

// US06 — Proposer un départ en réponse à une demande
// Owner: KORTAS Salsabil · Spec: docs/user-stories/US06-proposal-create.md
// Replace each notImplemented(...) with the real handler. Put SQL / business rules in a
// proposal-create.service.ts next to this file if the handler grows.
export const proposalCreateRouter = Router();

proposalCreateRouter.post('/requests/:id/proposals', authenticate, requireRole('driver'), notImplemented('US06'));
