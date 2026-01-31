const express = require('express');
const bodyParser = require('body-parser');
const fileupload = require('express-fileupload');
const cors = require('cors');
const routes = require('../routes');
const {swaggerDocs} = require('./swagger.js');
const {Handle404Error} = require('../helpers');

/**
 * Create Express App
 */
const app = express();

/**
 * Configure Express App
 */
app.use(bodyParser.json({limit: '50mb'}));
app.use(
  bodyParser.urlencoded({
    limit: '50mb',
    extended: true,
    parameterLimit: 50000,
  }),
);
app.use(bodyParser.raw({limit: '50mb'}));
// enable file upload
app.use(
  fileupload({
    limits: {fileSize: 50 * 1024 * 1024},
    debug: false,
  }),
);
// set public static folder
// app.use(express.static('public'));
app.use('/public', express.static('public'));

// enable CORS - Cross Origin Resource Sharing
app.use(
  cors({
    origin: '*',
  }),
);
app.use(express.json());
app.disable('x-powered-by'); // less hackers know about our stack

/**
 * Swagger Doc route
 */
swaggerDocs(app);

// Mount API routes
app.use('/', routes);

// Handle all unknown route request
app.use(Handle404Error);

/**
 * Exports express
 * @public
 */
module.exports = app;
