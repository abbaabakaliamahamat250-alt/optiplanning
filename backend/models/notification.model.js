const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Notification = sequelize.define('Notification', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },

  // VARCHAR(255) NOT NULL
  contenu: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },

  // DATETIME DEFAULT NOW()
  date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },

  // TINYINT(1) DEFAULT 0 → false = non lu, true = lu
  lu: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },

  // FK → utilisateurs(id) ON DELETE CASCADE
  utilisateur_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },

}, {
  tableName:  'notification',
  timestamps: true,
});

module.exports = Notification;