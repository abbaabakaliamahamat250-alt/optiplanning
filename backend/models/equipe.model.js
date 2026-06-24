const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Equipe = sequelize.define('Equipe', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },

  nom: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },

  service_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },

}, {
  tableName:  'equipe',
  timestamps: true,
});

module.exports = Equipe;