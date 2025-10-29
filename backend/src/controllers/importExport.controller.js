// server/src/controllers/importExport.controller.js
const importExportService = require('../services/importExport.service');
const { excelUpload } = require('../middlewares/upload.middleware'); // Need a specific upload middleware

// @desc    BULK IMPORT data for an entity
// @route   POST /api/import-export/import/:entityType
// @access  Private
const importData = async (req, res, next) => {
    try {
        const { entityType } = req.params;
        
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded or invalid file type.' });
        }

        const { importedCount, totalRecords } = await importExportService.bulkImportData(
            entityType,
            req.file.path, // Path provided by multer
            req.user
        );

        res.status(200).json({ 
            message: `Import successful. Total records: ${totalRecords}, Imported: ${importedCount}.`,
        });

    } catch (error) {
        next(error);
    }
};

// @desc    BULK EXPORT data for an entity
// @route   GET /api/import-export/export/:entityType
// @access  Private
const exportData = async (req, res, next) => {
    try {
        const { entityType } = req.params;
        
        const buffer = await importExportService.bulkExportData(entityType, req.user);
        
        // Set response headers for file download
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=${entityType}-Export-${Date.now()}.xlsx`);
        
        res.send(buffer);
        
    } catch (error) {
        next(error);
    }
};

module.exports = { importData, exportData };