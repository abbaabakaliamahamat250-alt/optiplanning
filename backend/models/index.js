const sequelize           = require('../config/db');
const { DataTypes }       = require('sequelize');

// ── Chargement des modèles ──────────────────────────────────────────
const User                = require('./user.model');
const Equipe              = require('./equipe.model');
const Service             = require('./service.model');
const Planning            = require('./planning.model');
const DemandeRemplacement = require('./demandeRemplacement.model');
const Notification        = require('./notification.model');
const Message             = require('./message.model');
const RotationConfig      = require('./rotationConfig.model')(sequelize, DataTypes);

// ════════════════════════════════════════════════════════════════════
// TOUTES LES ASSOCIATIONS (une seule fois, ici)
// ════════════════════════════════════════════════════════════════════

// Service → Equipe
Service.hasMany(Equipe,   { foreignKey: 'service_id', as: 'equipes',           onDelete: 'CASCADE'  });
Equipe.belongsTo(Service, { foreignKey: 'service_id', as: 'service' });

// Equipe → User
Equipe.hasMany(User,      { foreignKey: 'equipe_id',  as: 'membres',           onDelete: 'SET NULL' });
User.belongsTo(Equipe,    { foreignKey: 'equipe_id',  as: 'equipe' });

// Service → User
Service.hasMany(User,     { foreignKey: 'service_id', as: 'employes',          onDelete: 'SET NULL' });
User.belongsTo(Service,   { foreignKey: 'service_id', as: 'service' });

// User → Planning (employé)
User.hasMany(Planning,    { foreignKey: 'utilisateur_id', as: 'plannings',     onDelete: 'CASCADE'  });
Planning.belongsTo(User,  { foreignKey: 'utilisateur_id', as: 'employe' });

// User → Planning (créateur)
User.hasMany(Planning,    { foreignKey: 'cree_par_id', as: 'plannings_crees',  onDelete: 'SET NULL' });
Planning.belongsTo(User,  { foreignKey: 'cree_par_id', as: 'cree_par' });

// Service → Planning
Service.hasMany(Planning,   { foreignKey: 'service_id', as: 'plannings',       onDelete: 'CASCADE'  });
Planning.belongsTo(Service, { foreignKey: 'service_id', as: 'service_planning' });

// User → DemandeRemplacement (demandeur)
User.hasMany(DemandeRemplacement,   { foreignKey: 'utilisateur_id', as: 'demandes',          onDelete: 'CASCADE'  });
DemandeRemplacement.belongsTo(User, { foreignKey: 'utilisateur_id', as: 'demandeur' });

// User → DemandeRemplacement (responsable)
User.hasMany(DemandeRemplacement,   { foreignKey: 'traite_par_id',  as: 'demandes_traitees', onDelete: 'SET NULL' });
DemandeRemplacement.belongsTo(User, { foreignKey: 'traite_par_id',  as: 'traite_par' });

// Planning → DemandeRemplacement
Planning.hasMany(DemandeRemplacement,   { foreignKey: 'planning_id', as: 'demandes',          onDelete: 'SET NULL' });
DemandeRemplacement.belongsTo(Planning, { foreignKey: 'planning_id', as: 'planning' });

// User → Notification
User.hasMany(Notification,   { foreignKey: 'utilisateur_id', as: 'notifications', onDelete: 'CASCADE'  });
Notification.belongsTo(User, { foreignKey: 'utilisateur_id', as: 'proprietaire' });

// User → Message (expéditeur)
User.hasMany(Message,   { foreignKey: 'expediteur_id',   as: 'messages_envoyes', onDelete: 'CASCADE'  });
Message.belongsTo(User, { foreignKey: 'expediteur_id',   as: 'expediteur' });

// User → Message (destinataire)
User.hasMany(Message,   { foreignKey: 'destinataire_id', as: 'messages_recus',   onDelete: 'CASCADE'  });
Message.belongsTo(User, { foreignKey: 'destinataire_id', as: 'destinataire' });

// User → RotationConfig (créateur)
User.hasMany(RotationConfig,   { foreignKey: 'cree_par', as: 'rotation_configs', onDelete: 'SET NULL' });
RotationConfig.belongsTo(User, { foreignKey: 'cree_par', as: 'createur' });

// ── Exports ─────────────────────────────────────────────────────────
module.exports = {
  sequelize,
  Utilisateur: User,
  User,
  Equipe,
  Service,
  Planning,
  DemandeRemplacement,
  Notification,
  Message,
  RotationConfig,
};