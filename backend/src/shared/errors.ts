import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Placeholder handler for endpoints not built yet. Replace it with the real handler. */
export const notImplemented =
  (story: string): RequestHandler =>
  (_req, res) => {
    res.status(501).json({ message: `${story} : pas encore implémentée` });
  };

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ message: 'Ressource introuvable' });
};

// Express 5 forwards errors thrown in async handlers here automatically.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message });
    return;
  }
  if (err instanceof ZodError) {
    res.status(400).json({
      message: 'Données invalides',
      issues: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
    });
    return;
  }
  console.error(err);
  res.status(500).json({ message: 'Erreur interne du serveur' });
};
