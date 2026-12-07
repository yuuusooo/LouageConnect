const express = require('express');
const referenceRoutes = require('./routes/reference.routes');
const tripRequestRoutes = require('./routes/trip-request.routes');
const proposalRoutes = require('./routes/proposal.routes');
const adminRoutes = require('./routes/admin.routes');
const authRoutes = require('./routes/auth.routes');
const { authenticate, requireRole } = require('./middlewares/auth.middleware');
const proposalController = require('./controllers/proposal.controller');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');


const app = express();

// Middleware CORS natif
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

// Route de vérification rapide
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'LouageConnect API' });
});
// US13 — Annuler une proposition envoyée (Chauffeur uniquement)
app.patch('/api/proposals/:id/driver-cancel', authenticate, requireRole('driver'), proposalController.cancelByDriver);
// Routes métier
app.use('/api/auth', authRoutes);
app.use('/api', referenceRoutes);

// US09 — Propositions du chauffeur connecté (placé avant les routes paramétrées /:id)
app.get('/api/proposals/mine', authenticate, requireRole('driver'), proposalController.listForDriver);

app.use('/api/trip-requests', tripRequestRoutes);
app.use('/api/trip-requests', proposalRoutes);
app.use('/api/proposals', proposalRoutes);


// US08 & US10 — Accepter ou refuser une proposition (Passager uniquement)
app.post('/api/proposals/:id/accept', authenticate, requireRole('passenger'), proposalController.accept);
app.post('/api/proposals/:id/refuse', authenticate, requireRole('passenger'), proposalController.refuse);
app.use('/api/admin', adminRoutes);
// Gestion des erreurs
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;