import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth';
import { notImplemented } from '../../shared/errors';

// US03 — Publier une demande de trajet
// Owner: FERCHICHI Rayen · Spec: docs/user-stories/US03-request-create.md
// Replace each notImplemented(...) with the real handler. Put SQL / business rules in a
// request-create.service.ts next to this file if the handler grows.
export const requestCreateRouter = Router();

requestCreateRouter.post('/requests', authenticate, requireRole('passenger'), notImplemented('US03'));
