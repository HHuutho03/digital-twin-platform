const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Factory = sequelize.define('Factory', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    model_3d_url: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    thumbnail_url: {
      type: DataTypes.STRING(255),
      allowNull: true,
    }
  }, {
    tableName: 'factories',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  });

  return Factory;
};
