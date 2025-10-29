// server/src/middlewares/upload.middleware.js
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url'; // <-- IMPORT THIS

// --- FIX FOR __dirname in ES6 MODULES ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// --- (Now you can use __dirname just like before) ---

// --- 1. CONFIGURATION: Land Document Storage ---
const landStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '..', '..', 'uploads', 'documents');
        
        // Create the directory if it doesn't exist
        fs.mkdirSync(uploadDir, { recursive: true });
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    },
});

// --- 2. CONFIGURATION: Land Document File Filter (PDFs, DOCs, Images) ---
const landFileFilter = (req, file, cb) => {
    // Allowed extensions: pdf|doc|docx|jpg|jpeg|png|webp
    const allowedTypes = /pdf|doc|docx|jpg|jpeg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type for Land documents. Only PDF, DOCX, and common images are allowed.'), false);
    }
};

// --- 3. Multer Instance for Land Uploads ---
const landUploadInstance = multer({
    storage: landStorage,
    fileFilter: landFileFilter,
    limits: {
        fileSize: 1024 * 1024 * 5 // 5 MB file size limit
    }
});

// --- 4. Define Fields for Land Entity (Multi-field upload) ---
// --- CHANGED: Added 'export' ---
export const landUpload = landUploadInstance.fields([
    { name: 'property_card', maxCount: 1 },
    { name: 'google_mapping', maxCount: 1 },
    { name: 'plot_layout', maxCount: 1 },
    { name: 'dp_remark', maxCount: 1 },
    { name: 'survey_title', maxCount: 1 },
    { name: 'iod', maxCount: 1 },
    { name: 'noc', maxCount: 1 },
]);


// ===================================================================

// --- 5. CONFIGURATION: Excel/CSV Import Storage ---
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

// --- 6. CONFIGURATION: Excel/CSV File Filter ---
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

// --- 7. Multer Instance for Excel Uploads ---
const excelUploadInstance = multer({
    storage: excelStorage,
    fileFilter: excelFileFilter,
    limits: { fileSize: 1024 * 1024 * 10 } // 10MB limit for bulk files
});

// --- 8. Define Single File Uploader for Bulk Import ---
// --- CHANGED: Added 'export' ---
export const excelUpload = excelUploadInstance.single('importFile'); 


// --- 9. FINAL EXPORT ---
// module.exports = { landUpload, excelUpload }; // <-- REMOVED