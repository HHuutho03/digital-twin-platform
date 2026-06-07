const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Alert = sequelize.define('Alert', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    asset_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    device_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    attribute: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    threshold_value: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    actual_value: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    severity: {
      type: DataTypes.ENUM('WARNING', 'CRITICAL'),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('ACTIVE', 'ACKNOWLEDGED', 'RESOLVED'),
      defaultValue: 'ACTIVE',
    },
    triggered_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    resolved_at: {
      type: DataTypes.DATE,
      allowNull: true,
    }
  }, {
    tableName: 'alerts',
    timestamps: false,
  });

  return Alert;
};
