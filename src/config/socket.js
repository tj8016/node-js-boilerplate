const app = require('./express');
const http = require('http');
const socket = require('socket.io');

/*
 * Creating socket routes
 * Sockets are divided into namespace, used as router
 * The namespace / socket router are imported from routes/socket.js
 * The middleware to verify token for all socket connection exists at middleware/index.js and imported to routes/socket.js
 * All socket controllers exists in controller/socket.controller.js
 */

const server = http.createServer(app);
const io = socket(server);
require('../routes/socket.routes')(io);

module.exports = server;
