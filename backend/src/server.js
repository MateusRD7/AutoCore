const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const envPath = path.resolve(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...rest] = trimmed.split('=');
      if (key && rest.length) {
        process.env[key.trim()] = rest.join('=').trim();
      }
    }
  }
}

const PORT = process.env.PORT || 3000;

async function startServer() {
  const { initDatabase } = require('./database/connection');
  await initDatabase();


  const { initializeDatabase } = require('./database/schema');
  initializeDatabase();


  const settingsModel = require('./models/settingsModel');
  if (!settingsModel.get('workshop_type')) {
    settingsModel.set('workshop_type', 'car');
  }
  if (!settingsModel.get('workshop_name')) {
    settingsModel.set('workshop_name', 'Oficina Mecânica');
  }


  const bcrypt = require('bcryptjs');
  const userModel = require('./models/userModel');
  const admin = userModel.findByEmail('admin@oficina.com');
  if (!admin) {
    const hash = await bcrypt.hash('admin123', 10);
    userModel.create({
      name: 'Administrador',
      email: 'admin@oficina.com',
      password: hash,
      role: 'admin'
    });
    console.log('[INIT] Admin padrão criado: admin@oficina.com / admin123');
  }

  const app = express();


  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));


  app.use('/api', require('./routes'));


  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });


  const errorHandler = require('./middlewares/errorHandler');
  app.use(errorHandler);


  app.listen(PORT, () => {
    console.log(`[SERVER] API rodando em http://localhost:${PORT}`);
    console.log(`[SERVER] Health: http://localhost:${PORT}/health`);
    console.log(`[SERVER] Login: admin@oficina.com / admin123`);
  });
}

startServer().catch(err => {
  console.error('[FATAL] Erro ao iniciar servidor:', err);
  process.exit(1);
});

module.exports = startServer;