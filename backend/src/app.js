// BuildFlowCRM/server/src/app.js

const express = require('express');
const cors = require('cors');

// --- 1. Middleware Imports ---
const { notFound, errorHandler } = require('./middlewares/error.middleware'); 

// --- 2. Route Imports ---
const authRoutes = require('./routes/auth.routes');
const contactsRoutes = require('./routes/contacts.routes');
const leadsRoutes = require('./routes/leads.routes');
const developerCompanyRoutes = require('./routes/developerCompany.routes');
const inventoryRoutes = require('./routes/inventory.routes');
const landRoutes = require('./routes/land.routes');
const pendingActionRoutes = require('./routes/pendingAction.routes');
const projectRoutes = require('./routes/project.routes');
const importExportRoutes = require('./routes/importExport.routes'); // NEW
// --- 3. App Initialization ---
const app = express();

// --- 4. Core Middleware Setup ---
app.use(cors()); 
app.use(express.json()); 


// --- 5. Routes Definition ---
app.use('/api/auth', authRoutes);
app.use('/api/contacts', contactsRoutes);        
app.use('/api/leads', leadsRoutes);             
app.use('/api/developers', developerCompanyRoutes); 
app.use('/api/inventory', inventoryRoutes);       
app.use('/api/land', landRoutes);                 
app.use('/api/pending-actions', pendingActionRoutes); 
app.use('/api/projects', projectRoutes);          
app.use('/api/import-export', importExportRoutes); // NEW ROUTE
// --- 6. Base Route ---
app.get('/', (req, res) => res.send('BuildFlowCRM API Running!'));


// --- 7. Error Handlers (MUST be last) ---
app.use(notFound);
app.use(errorHandler);

module.exports = app;