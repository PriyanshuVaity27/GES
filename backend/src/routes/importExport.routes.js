// server/src/routes/importExport.routes.js
import express from 'express'; // <-- CHANGED
import { protect } from '../middlewares/auth.middleware.js'; // <-- CHANGED (and added .js)
import { importData, exportData } from '../controllers/importExport.controller.js'; // <-- CHANGED (and added .js)
import { excelUpload } from '../middlewares/upload.middleware.js'; // <-- CHANGED (and added .js)

const router = express.Router();

// Route for importing data (requires file upload middleware)
router.post('/import/:entityType', protect, excelUpload, importData);

// Route for exporting data
router.get('/export/:entityType', protect, exportData);

export default router; // <-- CHANGED