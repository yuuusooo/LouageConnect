import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth';
import { notImplemented } from '../../shared/errors';

// US11 — Annuler une demande non confirmée
// Owner: KORTAS Salsabil · Spec: docs/user-stories/US11-request-cancel.md
// Replace each notImplemented(...) with the real handler. Put SQL / business rules in a
// request-cancel.service.ts next to this file if the handler grows.
export const requestCancelRouter = Router();

requestCancelRouter.patch('/requests/:id/cancel', authenticate, requireRole('passenger'), notImplemented('US11'));
