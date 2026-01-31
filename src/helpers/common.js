/**
 * All common helper methods goes here
 */

const {Handle200Response} = require('./response-handler');

/**
 * Health check default api response
 * @param {*} res response instance
 * @returns response data
 */
exports.healthCheckAPIResponse = res => {
  return Handle200Response(res, {message: 'API Server Running.'});
};

/**
 * Build session info from IP and user-agent
 * @param {string} ip_address - IP address of the client
 * @param {string} user_agent - User-agent string from request headers
 * @returns {object} session info { device_name, user_agent, ip_address, city, country, timezone }
 */
exports.buildSessionInfo = (ip_address, user_agent) => {
  // Parse device/browser
  const parser = new UAParser(user_agent || '');
  const uaResult = parser.getResult();
  const device_name = `${uaResult.browser.name || 'Unknown Browser'} ${
    uaResult.browser.version || ''
  } on ${uaResult.os.name || 'Unknown OS'} ${uaResult.os.version || ''}`.trim();

  // Parse geo-location
  let city = '';
  let country = '';
  let timezone = '';

  if (ip_address) {
    const geo = geoip.lookup(ip_address);
    if (geo) {
      city = geo.city || '';
      country = geo.country || '';
      timezone = geo.timezone || '';
    }
  }

  return {
    device_name,
    user_agent: user_agent || '',
    ip_address: ip_address || '',
    city,
    country,
    timezone,
  };
};
