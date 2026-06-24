const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const DemandeRemplacement = sequelize.define('DemandeRemplacement', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },

  // TEXT NOT NULL
  contenu: {
    type: DataTypes.TEXT,
    allowNull: false,
  },

  // ENUM DEFAULT 'en_attente'
  statut: {
    type: DataTypes.ENUM('en_attente', 'accepte', 'refuse', 'valide'),
    defaultValue: 'en_attente',
  },

  // DATETIME NOT NULL
  date: {
    type: DataTypes.DATE,
    allowNull: false,
  },

  // TEXT NULL — commentaire du responsable
  commentaire: {
    type: DataTypes.TEXT,
    allowNull: true,
  },

  // FK → utilisateurs(id) ON DELETE CASCADE — celui qui demande
  utilisateur_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },

  // FK → utilisateurs(id) ON DELETE SET NULL — celui qui traite
  traite_par_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },

  // FK → planning(id) ON DELETE SET NULL — planning concerné
  planning_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },

}, {
  tableName:  'demande_remplacement',
  timestamps: true,
});

module.exports = DemandeRemplacement;