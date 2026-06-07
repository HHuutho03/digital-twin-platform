const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Workshop = sequelize.define('Workshop', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    factory_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    layout_config: {
      type: DataTypes.JSON,
      allowNull: true,
    }
  }, {
    tableName: 'workshops',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  });

  return Workshop;
};
