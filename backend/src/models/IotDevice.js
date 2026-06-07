const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const IotDevice = sequelize.define('IotDevice', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    asset_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    device_token: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    protocol: {
      type: DataTypes.ENUM('MQTT', 'HTTP', 'COAP', 'OPCUA'),
      defaultValue: 'MQTT',
    },
    status: {
      type: DataTypes.ENUM('ONLINE', 'OFFLINE', 'FAULT'),
      defaultValue: 'OFFLINE',
    },
    last_seen: {
      type: DataTypes.DATE,
      allowNull: true,
    }
  }, {
    tableName: 'iot_devices',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  });

  return IotDevice;
};
