const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const TelemetryData = sequelize.define('TelemetryData', {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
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
    value: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    unit: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    timestamp: {
      type: DataTypes.DATE,
      primaryKey: true,
      allowNull: false,
    }
  }, {
    tableName: 'telemetry_data',
    timestamps: false, // telemetry data has a specific timestamp field, no default created_at/updated_at
  });

  return TelemetryData;
};
