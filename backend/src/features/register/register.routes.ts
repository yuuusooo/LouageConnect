import { Router } from 'express';
import { notImplemented } from '../../shared/errors';

// US01 — Créer un compte (passager ou chauffeur)
// Owner: BEN GHEZAIL Rayen · Spec: docs/user-stories/US01-register.md
// Replace each notImplemented(...) with the real handler. Put SQL / business rules in a
// register.service.ts next to this file if the handler grows.
export const registerRouter = Router();

registerRouter.post('/auth/register', notImplemented('US01'));
