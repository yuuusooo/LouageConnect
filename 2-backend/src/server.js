const app = require('./app');
const { testConnection } = require('./config/db');

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  try {
    await testConnection();
    app.listen(PORT, () => {
      console.log(`[Serveur] LouageConnect API démarrée sur http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[Démarrage impossible] Échec de connexion à MySQL :', error.message);
    process.exit(1);
  }
}

startServer();