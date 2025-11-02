// server/src/middlewares/upload.middleware.js (CLEANED - Only Excel remains)

import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// --- FIX FOR __dirname in ES6 MODULES ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// REMOVED: Land Document Storage configuration

// --- CONFIGURATION: Excel/CSV Import Storage ---
const excelStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Upload to a temporary folder which the parser will clean up later
        const uploadDir = path.join(__dirname, '..', '..', 'uploads', 'temp');
        fs.mkdirSync(uploadDir, { recursive: true });
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'bulk-import-' + uniqueSuffix + path.extname(file.originalname));
    },
});

// --- CONFIGURATION: Excel/CSV File Filter ---
const excelFileFilter = (req, file, cb) => {
    const isExcel = file.mimetype.includes('spreadsheet') || file.mimetype.includes('excel');
    const isCSV = path.extname(file.originalname).toLowerCase() === '.csv';
    const isXLSX = path.extname(file.originalname).toLowerCase() === '.xlsx';

    if (isExcel || isCSV || isXLSX) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type for Bulk Import. Only Excel (.xlsx) and CSV files are allowed.'), false);
    }
};

// --- Multer Instance for Excel Uploads ---
const excelUploadInstance = multer({
    storage: excelStorage,
    fileFilter: excelFileFilter,
    limits: { fileSize: 1024 * 1024 * 10 } // 10MB limit for bulk files
});

// --- Define Single File Uploader for Bulk Import ---
export const excelUpload = excelUploadInstance.single('importFile'); 

// REMOVED: export const landUpload