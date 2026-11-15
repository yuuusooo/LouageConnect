import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { notImplemented } from '../../shared/errors';

// US02 — Se connecter et accéder à l’espace de son rôle
// Owner: BOUDHIR Med Youssef · Spec: docs/user-stories/US02-login.md
// Replace each notImplemented(...) with the real handler. Put SQL / business rules in a
// login.service.ts next to this file if the handler grows.
export const loginRouter = Router();

loginRouter.post('/auth/login', notImplemented('US02'));
loginRouter.get('/auth/me', authenticate, notImplemented('US02'));
