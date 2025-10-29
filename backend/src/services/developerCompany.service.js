// server/src/services/developerCompany.service.js

const { DeveloperCompany } = require('../models/DeveloperCompany.model');
const pendingActionService = require('./pendingAction.service'); // <-- NEW IMPORT for RBAC enforcement

// --- Helper Functions ---

/**
 * Generates the MongoDB filter based on the user's role.
 * Admin sees all records; Employee sees their own records or their boss's records.
 */
const generateRbacFilter = (user) => {
    if (user.role === 'admin') {
        return {}; // Admin sees all
    }
    return {
        $or: [
            { createdBy: user._id },
            { ownerBossId: user.boss_id }
        ]
    };
};

// --- CRUD Operations ---

// C: CREATE Developer Company (Handles all 4 types)
const createDeveloperCompany = async (companyData, user) => {
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;
    
    // UPDATED: Use the new unique discriminator names
    const validTypes = ['DeveloperCorporate', 'DeveloperCoworking', 'DeveloperWarehouse', 'DeveloperMall'];
    if (!companyData.company_type || !validTypes.includes(companyData.company_type)) {
        throw new Error(`Invalid or missing company_type. Must be one of: ${validTypes.join(', ')}.`);
    }

    const newCompany = await DeveloperCompany.create({
        ...companyData,
        createdBy: user._id,
        ownerBossId: ownerBossId
    });
    return newCompany;
};


// R: READ All Developer Companies (Handles RBAC visibility and filtering by type)
const getAllDeveloperCompanies = async (user, companyType) => {
    const filter = generateRbacFilter(user);
    
    if (companyType) {
        // Filter by specific type if provided
        // Example URL: /api/developers?type=DeveloperCorporate
        filter.company_type = companyType;
    }

    const companies = await DeveloperCompany.find(filter).sort({ name: 1 });
    return companies;
};

// R: READ Single Developer Company
const getDeveloperCompanyById = async (companyId, user) => {
    const rbacFilter = generateRbacFilter(user);
    const company = await DeveloperCompany.findOne({ _id: companyId, ...rbacFilter });
    
    if (!company) {
        throw new Error('Developer Company not found or access denied.');
    }
    return company;
};


// U: UPDATE Developer Company (Admin direct update vs. Employee pending action)
const updateDeveloperCompany = async (companyId, updateData, user) => {
    const company = await DeveloperCompany.findById(companyId);

    if (!company) throw new Error('Developer Company not found.');

    if (user.role === 'admin') {
        // Admin updates directly (using runValidators=true from the schema)
        return DeveloperCompany.findByIdAndUpdate(companyId, updateData, { new: true, runValidators: true });
    } else {
        // Employee logic: Must be their own record
        if (company.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit update requests for their own records.');
        }
        
        // --- INTEGRATION: Create Pending Action ---
        // The entity type string 'DeveloperCompany' remains the constant root entity name
        const action = await pendingActionService.createPendingAction('DeveloperCompany', companyId, 'UPDATE', updateData, user);
        return { message: 'Update request submitted for Admin approval.', pendingAction: action };
    }
};

// D: DELETE Developer Company (Admin direct delete vs. Employee pending action)
const deleteDeveloperCompany = async (companyId, user) => {
    const company = await DeveloperCompany.findById(companyId);

    if (!company) throw new Error('Developer Company not found.');

    if (user.role === 'admin') {
        // Admin deletes directly
        await DeveloperCompany.deleteOne({ _id: companyId });
        return { message: 'Developer Company deleted successfully.' };
    } else {
        // Employee logic: Must be their own record
        if (company.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit deletion requests for their own records.');
        }
        
        // --- INTEGRATION: Create Pending Action ---
        // The entity type string 'DeveloperCompany' remains the constant root entity name
        const action = await pendingActionService.createPendingAction('DeveloperCompany', companyId, 'DELETE', null, user);
        return { message: 'Deletion request submitted for Admin approval.', pendingAction: action };
    }
};

module.exports = {
    createDeveloperCompany,
    getAllDeveloperCompanies,
    getDeveloperCompanyById,
    updateDeveloperCompany,
    deleteDeveloperCompany
};