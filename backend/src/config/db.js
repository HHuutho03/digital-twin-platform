const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'sg3d_digital_twin',
  process.env.DB_USER || 'sg3d_user',
  process.env.DB_PASSWORD || 'sg3d_password',
  {
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306'),
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    timezone: '+07:00'
  }
);

// Test database connection
sequelize.authenticate()
  .then(() => {
    console.log('✅ MySQL/MariaDB connected successfully via Sequelize.');
  })
  .catch(err => {
    console.error('❌ MySQL/MariaDB connection failed:', err.message);
  });

module.exports = sequelize;
