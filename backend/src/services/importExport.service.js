// server/src/services/importExport.service.js
import { parseExcelFile } from '../utils/excel-parser.js';
import { generateExcelBuffer } from '../utils/excel-generator.js';

// Import all models for the map
import { Contact } from '../models/Contact.model.js'; 
import Lead from '../models/Lead.model.js';
import { DeveloperCompany } from '../models/DeveloperCompany.model.js'; 
import { Project } from '../models/Project.model.js'; 
import { Inventory } from '../models/Inventory.model.js'; 
import Land from '../models/Land.model.js';

// Map entity names to their Mongoose Model
const ModelMap = {
    'Contact': Contact,
    'Lead': Lead,
    'DeveloperCompany': DeveloperCompany,
    'Project': Project,
    'Inventory': Inventory,
    'Land': Land,
};

const getModel = (entityType) => {
    const Model = ModelMap[entityType];
    if (!Model) throw new Error(`Invalid entity type for import/export: ${entityType}`);
    return Model;
};

// FIX: Generate RBAC Filter using the correct snake_case fields (created_by, owner_boss_id)
const generateRbacFilter = (user) => {
    if (user.role === 'admin') {
        return {}; // Admin sees all
    }
    return {
        $or: [
            { created_by: user._id }, // Use snake_case field from model
            { owner_boss_id: user.boss_id } // Use snake_case field from model
        ]
    };
};


// --- Import Logic ---
export const bulkImportData = async (entityType, filePath, user) => {
    const Model = getModel(entityType);
    const records = await parseExcelFile(filePath);
    // Use snake_case field from user object
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id; 
    let importedCount = 0; 

    for (const record of records) {
        // 1. Add RBAC fields (Using snake_case for consistency with model)
        const finalRecord = {
            ...record,
            created_by: user._id, // Use snake_case field
            owner_boss_id: ownerBossId, // Use snake_case field
        };

        // 2. Attempt insertion
        try {
            await Model.create(finalRecord);
            importedCount++;
        } catch (error) {
            console.error(`Import failed for record: ${JSON.stringify(record)}. Error: ${error.message}`);
        }
    }

    return { importedCount, totalRecords: records.length };
};


// --- Export Logic ---
export const bulkExportData = async (entityType, user) => {
    const Model = getModel(entityType);
    
    // FIX: Apply RBAC filter for employee exports
    const rbacFilter = (user.role === 'admin') ? {} : generateRbacFilter(user);
    const data = await Model.find(rbacFilter).lean(); // Apply filter here

    // Determine headers dynamically
    const headers = data.length > 0 ? Object.keys(data[0]) : [];

    // Filter out internal MongoDB keys
    const cleanHeaders = headers.filter(h => !h.startsWith('__') && h !== 'password');
    
    const buffer = await generateExcelBuffer(data, cleanHeaders);
    
    return buffer;
};