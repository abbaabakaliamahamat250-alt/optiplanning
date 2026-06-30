module.exports = (sequelize, DataTypes) => {
  const RotationConfig = sequelize.define('RotationConfig', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    cycles: {
      type: DataTypes.JSON,
      allowNull: false,
      comment: 'Tableau de 6 objets { matin, soir, repos }',
    },
    date_debut: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      comment: 'Date à partir de laquelle cette config s\'applique',
    },
    cree_par: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'utilisateurs', key: 'id' },
    },
  }, {
    tableName: 'rotation_configs',
    timestamps: true,
  });

  RotationConfig.associate = (models) => {
    RotationConfig.belongsTo(models.Utilisateur, {
      foreignKey: 'cree_par',
      as: 'createur',
    });
  };

  return RotationConfig;
};