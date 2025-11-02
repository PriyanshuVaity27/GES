import * as importExportService from '../services/importExport.service.js';

// @desc     Import data from an uploaded Excel file
// @route     POST /api/import/:entityType
// @access    Private (Uses protect and excelUpload middleware)
export const importData = async (req, res, next) => {
    try {
        const { entityType } = req.params;
        // req.file is populated by the 'excelUpload' multer middleware
        const file = req.file; 

        if (!file) {
            // Throw a custom error if no file was uploaded
            const error = new Error('No Excel file was uploaded for import.');
            error.statusCode = 400;
            throw error;
        }

        // Delegate file processing and database insertion to the service layer
        const result = await importExportService.handleImport(entityType, file, req.user);

        res.status(200).json({
            message: `Successfully processed ${result.count} records for ${entityType}.`,
            summary: result.summary, // e.g., { created: 10, updated: 5, skipped: 2 }
        });
    } catch (error) {
        // Pass to Express error handler
        next(error);
    }
};

// @desc     Export data to an Excel file
// @route     GET /api/export/:entityType
// @access    Private (Uses protect middleware)
export const exportData = async (req, res, next) => {
    try {
        const { entityType } = req.params;
        // Service generates the Excel file buffer from database data
        const excelBuffer = await importExportService.generateExport(entityType, req.query, req.user);

        // Set response headers to prompt a file download
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=${entityType}-export-${Date.now()}.xlsx`);
        res.setHeader('Content-Length', excelBuffer.length);
        
        // Send the buffer to the client
        res.status(200).send(excelBuffer);

    } catch (error) {
        // Pass to Express error handler
        next(error);
    }
};
