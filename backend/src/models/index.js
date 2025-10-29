// server/src/models/index.js

// Require all model files to ensure Mongoose compiles the schemas and discriminators ONCE.
require('./User.model');
require('./Lead.model');
require('./Contact.model');
require('./DeveloperCompany.model');
require('./Project.model');
require('./Inventory.model');
require('./Land.model');
require('./PendingAction.model');

// Export Mongoose instance
module.exports = require('mongoose');