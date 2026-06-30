process.on('uncaughtException',  err => console.error('UNCAUGHT:', err));
process.on('unhandledRejection', err => console.error('UNHANDLED:', err));

require('dotenv').config();

const express  = require('express');
const cors     = require('cors');
const sequelize = require('./config/db');

// ── Import des modèles (charge les associations via index.js) ──
require('./models');

// ── Import des routes ───────────────────────────────────────────
const authRoutes          = require('./routes/Auth.Route');
const usersRoutes         = require('./routes/Users.Route');
const equipeRoutes        = require('./routes/Equipe.Route');
const serviceRoutes       = require('./routes/service.Route');
const planningRoutes      = require('./routes/Planning.Route');
const demandeRoutes       = require('./routes/Demande.Route');
const notifRoutes         = require('./routes/Notification.Route');
const messageRoutes       = require('./routes/Message.Route');
const rotationConfigRoute = require('./routes/RotationConfig.Route');

// ── Création de l'app ───────────────────────────────────────────
const app = express();

app.use(express.json());
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));

// ── Routes ──────────────────────────────────────────────────────
app.use('/api/auth',            authRoutes);
app.use('/api/utilisateurs',    usersRoutes);
app.use('/api/equipes',         equipeRoutes);
app.use('/api/services',        serviceRoutes);
app.use('/api/planning',        planningRoutes);
app.use('/api/demandes',        demandeRoutes);
app.use('/api/notifications',   notifRoutes);
app.use('/api/messages',        messageRoutes);
app.use('/api/rotation-config', rotationConfigRoute);

app.get('/', (req, res) => res.json({ message: 'OptiPlanning API', statut: 'en ligne' }));

// ── Démarrage ────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;

sequelize.sync({ alter: false })
  .then(() => {
    console.log('✔ Modèles synchronisés avec MySQL');
    app.listen(PORT, () => console.log(`✔ Serveur démarré → http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('✗ Erreur sync MySQL :', err);
    process.exit(1);
  });