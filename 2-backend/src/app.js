const express = require('express');
const referenceRoutes = require('./routes/reference.routes');
const tripRequestRoutes = require('./routes/trip-request.routes');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');
const proposalRoutes = require('./routes/proposal.routes');

const app = express();

// Middleware CORS natif (remplace le package externe `cors`)
app.use((req, res, next) => {
  const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:4200';
  res.header('Access-Control-Allow-Origin', allowedOrigin);
  res.header('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-user-id');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  return next();
});

app.use(express.json());

// Route de vérification rapide de l'état de l'API
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'LouageConnect API' });
});

// Routes métier (Référentiel stations/destinations + US03 + préparation US05)
app.use('/api', referenceRoutes);
app.use('/api/trip-requests', tripRequestRoutes);

// Routes pour les propositions (US08 : Accepter une proposition)
app.use('/api/proposals', proposalRoutes);

// Gestion des routes inexistantes et des erreurs centralisées
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;