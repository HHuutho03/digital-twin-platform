const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Factory Digital Twin Platform API',
      version: '1.0.0',
      description: 'API Documentation for the StarGlobal 3D Digital Twin Platform. Exposes factory, workshop, asset, alert, and O&M maintenance ticket APIs.',
    },
    servers: [
      {
        url: 'http://localhost:5000/api',
        description: 'API Base URL',
      },
    ],
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = {
  swaggerUi,
  swaggerSpec,
};
