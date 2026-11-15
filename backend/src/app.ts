import cors from 'cors';
import express from 'express';
import { config } from './config';
import { errorHandler, notFound } from './shared/errors';
import { apiRouter } from './routes';

export function createApp() {
  const app = express();
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use('/api', apiRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
