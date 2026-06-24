const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Planning = sequelize.define('Planning', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },

  // DATETIME NOT NULL
  heureDebut: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'heureDebut',
  },

  // DATETIME NOT NULL
  heureFin: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'heureFin',
  },

  // ENUM DEFAULT 'planifie'
  statut: {
    type: DataTypes.ENUM('planifie', 'en_cours', 'termine', 'annule'),
    defaultValue: 'planifie',
  },

  // TEXT NULL
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },

  // FK → utilisateurs(id) ON DELETE CASCADE
  utilisateur_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },

  // FK → services(id) ON DELETE CASCADE
  service_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },

  // FK → utilisateurs(id) ON DELETE SET NULL
  cree_par_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },

}, {
  tableName:  'planning',
  timestamps: true,

  validate: {
    heureFinValide() {
      if (this.heureFin <= this.heureDebut) {
        throw new Error('heureFin doit être après heureDebut');
      }
    },
  },
});

module.exports = Planning;