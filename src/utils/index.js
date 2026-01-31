const constants = require('./constants');
const swaggerConfigs = require('./swagger-configs');

module.exports = {
  constants,
  ...swaggerConfigs,
};
