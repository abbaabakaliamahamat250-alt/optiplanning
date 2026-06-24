const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Service = sequelize.define('Service', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },

  libelle: {
  type: DataTypes.STRING(100),
  allowNull: false,
  
},

  nombre_personnel: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },

}, {
  tableName:  'services',
  timestamps: true,
});

module.exports = Service;