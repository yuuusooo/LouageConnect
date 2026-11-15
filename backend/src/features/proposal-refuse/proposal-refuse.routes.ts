import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth';
import { notImplemented } from '../../shared/errors';

// US10 — Refuser une proposition
// Owner: FERCHICHI Rayen · Spec: docs/user-stories/US10-proposal-refuse.md
// Replace each notImplemented(...) with the real handler. Put SQL / business rules in a
// proposal-refuse.service.ts next to this file if the handler grows.
export const proposalRefuseRouter = Router();

proposalRefuseRouter.post('/proposals/:id/refuse', authenticate, requireRole('passenger'), notImplemented('US10'));
