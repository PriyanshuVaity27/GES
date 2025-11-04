import * as importExportService from '../services/importExport.service.js';
// Note: Assumes excelUpload middleware handles file and populates req.file

// @desc    BULK IMPORT data for an entity
// @route   POST /api/import-export/import/:entityType
export const importData = async (req, res, next) => {
    try {
        const { entityType } = req.params;
        
        if (!req.file) {
            // This error is usually caught by the excelUpload middleware's fileFilter, 
            // but checked again here for robustness.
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
        // Handle service errors (e.g., parsing failures, database errors)
        next(error);
    }
};

// @desc    BULK EXPORT data for an entity
// @route   GET /api/import-export/export/:entityType
export const exportData = async (req, res, next) => {
    try {
        const { entityType } = req.params;
        
        const buffer = await importExportService.bulkExportData(entityType, req.user);
        
        // Set response headers for file download (Critical for browser)
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=${entityType}-Export-${Date.now()}.xlsx`);
        
        // Send the Excel binary buffer
        res.send(buffer);
        
    } catch (error) {
        next(error);
    }
};