const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const bcrypt    = require('bcryptjs');

const User = sequelize.define('User', {

  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },

  nom: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },

  email: {
    type: DataTypes.STRING(150),
    allowNull: false,
   
    validate: {
      isEmail: true,
    },
  },

  motDePasse: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'motDePasse',
  },

  statut: {
    type: DataTypes.ENUM('actif', 'inactif'),
    defaultValue: 'actif',
  },

  role: {
    type: DataTypes.ENUM('admin', 'surveillant_general', 'employe'),
    defaultValue: 'employe',
  },

  dateCreation: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'dateCreation',
  },

  equipe_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },

  service_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },

}, {
  tableName:  'utilisateurs',
  timestamps: true,

  hooks: {
    beforeCreate: async (user) => {
      user.motDePasse = await bcrypt.hash(user.motDePasse, 12);
    },
    beforeUpdate: async (user) => {
      if (user.changed('motDePasse')) {
        user.motDePasse = await bcrypt.hash(user.motDePasse, 12);
      }
    },
  },
});

User.prototype.verifierMotDePasse = async function(motDePasseSaisi) {
  return await bcrypt.compare(motDePasseSaisi, this.motDePasse);
};

module.exports = User;