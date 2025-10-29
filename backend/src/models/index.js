// server/src/models/index.js
import mongoose from 'mongoose';

// Import all model files to ensure Mongoose compiles the schemas
// and discriminators ONCE. The order doesn't matter,
// as long as they are all imported before the server starts.
import './User.model.js';
import './Lead.model.js';
import './Contact.model.js';
import './DeveloperCompany.model.js';
import './Project.model.js';
import './Inventory.model.js';
import './Land.model.js';
import './PendingAction.model.js';

// Export Mongoose instance
export default mongoose;