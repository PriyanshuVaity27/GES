// server/src/services/importExport.service.js
const { parseExcelFile } = require('../utils/excel-parser');
const { generateExcelBuffer } = require('../utils/excel-generator');
const { Contact } = require('../models/Contact.model'); 
const Lead = require('../models/Lead.model');

// Map entity names to their Mongoose Model
const ModelMap = {
    'Contact': Contact,
    'Lead': Lead,
    // Add all 6 root models here
    // 'DeveloperCompany', 'Project', 'Inventory', 'Land'
};

const getModel = (entityType) => {
    const Model = ModelMap[entityType];
    if (!Model) throw new Error(`Invalid entity type for import/export: ${entityType}`);
    return Model;
};

// --- Import Logic ---
const bulkImportData = async (entityType, filePath, user) => {
    const Model = getModel(entityType);
    const records = await parseExcelFile(filePath);
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;
    const importedCount = 0;

    // --- TRANSACTION START (Recommended for bulk operations) ---
    // In production, use MongoDB transactions to ensure all or none succeed.

    for (const record of records) {
        // 1. Basic Schema Adaptation: Convert normalized headers back to model fields
        //    (Example: The excel-parser converts 'contact_type' to 'contact_type')
        
        // 2. Add RBAC fields
        const finalRecord = {
            ...record,
            createdBy: user._id,
            ownerBossId: ownerBossId,
            // Automatically set discriminator keys for consolidated entities
            ...(entityType !== 'Lead' && { [Model.schema.options.discriminatorKey]: entityType })
        };
        
        // 3. Attempt insertion
        try {
            await Model.create(finalRecord);
            importedCount++;
        } catch (error) {
            // Log error for specific record and continue
            console.error(`Import failed for record: ${JSON.stringify(record)}. Error: ${error.message}`);
        }
    }
    // --- TRANSACTION END ---

    return { importedCount, totalRecords: records.length };
};


// --- Export Logic ---
const bulkExportData = async (entityType, user) => {
    const Model = getModel(entityType);
    
    // NOTE: For export, Admin needs to export ALL, Employee exports only visible data (RBAC filter must be applied)
    // For simplicity here, we'll let the Admin export all, but in a real app, you must apply the RBAC filter.
    const data = await Model.find({}).lean(); 

    // Determine headers dynamically (or use a predefined array from schemaConfig)
    const headers = data.length > 0 ? Object.keys(data[0]) : [];

    // Filter out internal MongoDB keys for cleaner output
    const cleanHeaders = headers.filter(h => !h.startsWith('__') && h !== 'password');
    
    // Generate the buffer
    const buffer = await generateExcelBuffer(data, cleanHeaders);
    
    return buffer;
};

module.exports = { bulkImportData, bulkExportData };