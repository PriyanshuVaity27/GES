// server/src/routes/importExport.routes.js
const express = require('express');
const { protect } = require('../middlewares/auth.middleware');
const { importData, exportData } = require('../controllers/importExport.controller');
// NOTE: Must implement excelUpload middleware (see Step 4)
const { excelUpload } = require('../middlewares/upload.middleware'); 

const router = express.Router();

// Route for importing data (requires file upload middleware)
router.post('/import/:entityType', protect, excelUpload, importData);

// Route for exporting data
router.get('/export/:entityType', protect, exportData);

module.exports = router;