const path = require('path');
const dotenv = require('dotenv').config();
const dotenvExample = require('dotenv').config({
  path: path.resolve(process.cwd(), '.env.example'),
});

if (
  Object !== null &&
  JSON.stringify(Object.keys(dotenv.parsed).sort()) !==
    JSON.stringify(Object.keys(dotenvExample.parsed).sort())
) {
  throw Error('Missing values in .env. Please refer to .env.example');
}

/**
 * Export all env variables and constant
 * @public
 */

module.exports = {
  port: Number(process.env['PORT']),
  mongodb: process.env['MONGO_CONNECTION_STRING'],
  db_name: process.env['MONGO_DB_NAME'],
  secret: process.env['JWT_SECRET'],
  env: process.env['NODE_ENV'],
  token_expiry_limit: Number(process.env['JWT_ACCESS_EXPIRATION_MINUTES']),
  app_socket_io_enable: process.env['APP_SOCKET_IO_ENABLE'] === 'true',
  host_url: process.env['HOST_URL'],
  public_data_location: process.env['PUBLIC_DATA_LOCATION'],
  public_image_location: process.env['PUBLIC_DATA_LOCATION'] + 'images/',
  otp_expiry_minutes: Number(process.env['OTP_EXPIRY_MINUTES']),
  mail: {
    host: process.env['EMAIL_HOST'],
    port: process.env['SMTP_PORT'],
    secure: process.env['SMTP_SECURE'] === 'true',
    ssl_version: process.env['SSL_VERSION'],
    auth: {
      user: process.env['EMAIL_HOST_USER'],
      password: process.env['EMAIL_HOST_PASSWORD'],
    },
  },
};
