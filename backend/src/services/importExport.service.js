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

// --- Import Logic ---
export const bulkImportData = async (entityType, filePath, user) => {
    const Model = getModel(entityType);
    const records = await parseExcelFile(filePath);
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;
    let importedCount = 0; // Use 'let' to allow modification

    // --- TRANSACTION START (Recommended for bulk operations) ---
    for (const record of records) {
        // 1. Add RBAC fields
        const finalRecord = {
            ...record,
            createdBy: user._id,
            ownerBossId: ownerBossId,
        };
        
        // 2. NOTE: The 'record' from 'parseExcelFile' MUST contain
        // the discriminator key (e.g., 'contact_type', 'project_type')
        // for discriminator models ('Contact', 'Project', etc.) to validate.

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
export const bulkExportData = async (entityType, user) => {
    const Model = getModel(entityType);
    
    // TODO: Apply RBAC filter for employee exports
    // const rbacFilter = (user.role === 'admin') ? {} : generateRbacFilter(user);
    const data = await Model.find({}).lean(); 

    // Determine headers dynamically
    const headers = data.length > 0 ? Object.keys(data[0]) : [];

    // Filter out internal MongoDB keys for cleaner output
    const cleanHeaders = headers.filter(h => !h.startsWith('__') && h !== 'password');
    
    // Generate the buffer
    const buffer = await generateExcelBuffer(data, cleanHeaders);
    
    return buffer;
};