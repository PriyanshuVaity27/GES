// BuildFlowCRM/server/src/app.js
import express from 'express';
import cors from 'cors';

// --- 1. Middleware Imports ---
// Make sure to add .js to your local file imports
import { notFound, errorHandler } from './middlewares/error.middleware.js'; 

// --- 2. Route Imports ---
import authRoutes from './routes/auth.routes.js';
import contactsRoutes from './routes/contacts.routes.js';
import leadsRoutes from './routes/leads.routes.js';
import developerCompanyRoutes from './routes/developerCompany.routes.js';
import inventoryRoutes from './routes/inventory.routes.js';
import landRoutes from './routes/land.routes.js';
import pendingActionRoutes from './routes/pendingAction.routes.js';
import projectRoutes from './routes/project.routes.js';
import importExportRoutes from './routes/importExport.routes.js';
import usersRoutes from './routes/users.routes.js';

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
app.use('/api/import-export', importExportRoutes);
app.use('/api/users', usersRoutes);

// --- 6. Base Route ---
app.get('/', (req, res) => res.send('BuildFlowCRM API Running!'));

// --- 7. Error Handlers (MUST be last) ---
app.use(notFound);
app.use(errorHandler);

// --- 8. Export ---
export default app; // Changed from module.exports