import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth';
import { notImplemented } from '../../shared/errors';

// US09 — Suivre ses propositions et confirmations
// Owner: BOUDHIR Med Youssef · Spec: docs/user-stories/US09-driver-proposals.md
// Replace each notImplemented(...) with the real handler. Put SQL / business rules in a
// driver-proposals.service.ts next to this file if the handler grows.
export const driverProposalsRouter = Router();

driverProposalsRouter.get('/driver/proposals', authenticate, requireRole('driver'), notImplemented('US09'));
