require('dotenv').config();

module.exports = {
  development: {
    username: process.env.DB_USER || 'sg3d_user',
    password: process.env.DB_PASSWORD || 'sg3d_password',
    database: process.env.DB_NAME || 'sg3d_digital_twin',
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306'),
    dialect: 'mysql'
  },
  test: {
    username: process.env.DB_USER || 'sg3d_user',
    password: process.env.DB_PASSWORD || 'sg3d_password',
    database: process.env.DB_NAME || 'sg3d_digital_twin',
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306'),
    dialect: 'mysql'
  },
  production: {
    username: process.env.DB_USER || 'sg3d_user',
    password: process.env.DB_PASSWORD || 'sg3d_password',
    database: process.env.DB_NAME || 'sg3d_digital_twin',
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306'),
    dialect: 'mysql'
  }
};
