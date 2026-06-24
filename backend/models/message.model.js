const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Message = sequelize.define('Message', {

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

  // DATETIME DEFAULT NOW()
  date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },

  // TINYINT(1) DEFAULT 0
  lu: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },

  // VARCHAR(200) NULL
  objet: {
    type: DataTypes.STRING(200),
    allowNull: true,
  },

  // FK → utilisateurs(id) ON DELETE CASCADE — expéditeur
  expediteur_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },

  // FK → utilisateurs(id) ON DELETE CASCADE — destinataire
  destinataire_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },

}, {
  tableName:  'message',
  timestamps: true,
});

module.exports = Message;