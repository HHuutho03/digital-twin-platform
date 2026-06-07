const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const MaintenanceSchedule = sequelize.define('MaintenanceSchedule', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    asset_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    interval_days: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    next_due_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    last_done_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('ACTIVE', 'PAUSED', 'OVERDUE'),
      defaultValue: 'ACTIVE',
    }
  }, {
    tableName: 'maintenance_schedules',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  });

  return MaintenanceSchedule;
};
