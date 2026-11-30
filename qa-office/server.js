const path = require('path');
const OfficeServer = require('./main/OfficeServer');

const configPath = path.resolve(process.env.QA_OFFICE_CONFIG || path.join(__dirname, 'resources', 'office.js'));
const config = require(configPath);
const port = Number(process.env.QA_OFFICE_PORT) || config.port;
new OfficeServer({ ...config, port }, __dirname).start();
