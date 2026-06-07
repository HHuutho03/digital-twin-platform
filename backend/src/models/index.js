const sequelize = require('../config/db');

// Load models
const Factory = require('./Factory')(sequelize);
const Workshop = require('./Workshop')(sequelize);
const User = require('./User')(sequelize);
const Asset = require('./Asset')(sequelize);
const IotDevice = require('./IotDevice')(sequelize);
const TelemetryData = require('./TelemetryData')(sequelize);
const Alert = require('./Alert')(sequelize);
const MaintenanceTicket = require('./MaintenanceTicket')(sequelize);
const MaintenanceSchedule = require('./MaintenanceSchedule')(sequelize);

// Define associations
// Factory <-> Workshop
Factory.hasMany(Workshop, { foreignKey: 'factory_id', as: 'workshops' });
Workshop.belongsTo(Factory, { foreignKey: 'factory_id', as: 'factory' });

// Workshop <-> User
Workshop.hasMany(User, { foreignKey: 'workshop_id', as: 'users' });
User.belongsTo(Workshop, { foreignKey: 'workshop_id', as: 'workshop' });

// Workshop <-> Asset
Workshop.hasMany(Asset, { foreignKey: 'workshop_id', as: 'assets' });
Asset.belongsTo(Workshop, { foreignKey: 'workshop_id', as: 'workshop' });

// Asset <-> IotDevice
Asset.hasMany(IotDevice, { foreignKey: 'asset_id', as: 'devices' });
IotDevice.belongsTo(Asset, { foreignKey: 'asset_id', as: 'asset' });

// Asset <-> Alert
Asset.hasMany(Alert, { foreignKey: 'asset_id', as: 'alerts' });
Alert.belongsTo(Asset, { foreignKey: 'asset_id', as: 'asset' });

// Asset <-> MaintenanceTicket
Asset.hasMany(MaintenanceTicket, { foreignKey: 'asset_id', as: 'tickets' });
MaintenanceTicket.belongsTo(Asset, { foreignKey: 'asset_id', as: 'asset' });

// Asset <-> MaintenanceSchedule
Asset.hasMany(MaintenanceSchedule, { foreignKey: 'asset_id', as: 'schedules' });
MaintenanceSchedule.belongsTo(Asset, { foreignKey: 'asset_id', as: 'asset' });

// IotDevice <-> Alert
IotDevice.hasMany(Alert, { foreignKey: 'device_id', as: 'alerts' });
Alert.belongsTo(IotDevice, { foreignKey: 'device_id', as: 'device' });

// User <-> MaintenanceTicket (Created)
User.hasMany(MaintenanceTicket, { foreignKey: 'created_by', as: 'createdTickets' });
MaintenanceTicket.belongsTo(User, { foreignKey: 'created_by', as: 'reporter' });

// User <-> MaintenanceTicket (Assigned)
User.hasMany(MaintenanceTicket, { foreignKey: 'assigned_to', as: 'assignedTickets' });
MaintenanceTicket.belongsTo(User, { foreignKey: 'assigned_to', as: 'assignee' });

module.exports = {
  sequelize,
  Factory,
  Workshop,
  User,
  Asset,
  IotDevice,
  TelemetryData,
  Alert,
  MaintenanceTicket,
  MaintenanceSchedule
};
