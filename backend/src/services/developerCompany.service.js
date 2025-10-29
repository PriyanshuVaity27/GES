// server/src/services/developerCompany.service.js
import { DeveloperCompany } from '../models/DeveloperCompany.model.js';
import * as pendingActionService from './pendingAction.service.js';

// --- Helper Functions ---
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

// C: CREATE Developer Company
export const createDeveloperCompany = async (companyData, user) => {
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;
    
    // --- BUG FIX: These types MUST match the discriminator names in the model ---
    const validTypes = ['DevCompanyCorporate', 'DevCompanyCoworking', 'DevCompanyWarehouse', 'DevCompanyMall'];
s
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


// R: READ All Developer Companies
export const getAllDeveloperCompanies = async (user, companyType) => {
    const filter = generateRbacFilter(user);
    
    if (companyType) {
        filter.company_type = companyType;
    }

    const companies = await DeveloperCompany.find(filter).sort({ name: 1 });
    return companies;
};

// R: READ Single Developer Company
export const getDeveloperCompanyById = async (companyId, user) => {
    const rbacFilter = generateRbacFilter(user);
    const company = await DeveloperCompany.findOne({ _id: companyId, ...rbacFilter });
    
    if (!company) {
        throw new Error('Developer Company not found or access denied.');
    }
    return company;
};


// U: UPDATE Developer Company
export const updateDeveloperCompany = async (companyId, updateData, user) => {
    const company = await DeveloperCompany.findById(companyId);

    if (!company) throw new Error('Developer Company not found.');

    if (user.role === 'admin') {
        // Admin updates directly
        return DeveloperCompany.findByIdAndUpdate(companyId, updateData, { new: true, runValidators: true });
    } else {
        // Employee logic
        if (company.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit update requests for their own records.');
        }
  s     
        const action = await pendingActionService.createPendingAction('DeveloperCompany', companyId, 'UPDATE', updateData, user);
        return { message: 'Update request submitted for Admin approval.', pendingAction: action };
    }
};

// D: DELETE Developer Company
export const deleteDeveloperCompany = async (companyId, user) => {
    const company = await DeveloperCompany.findById(companyId);

    if (!company) throw new Error('Developer Company not found.');

    if (user.role === 'admin') {
        // Admin deletes directly
        await DeveloperCompany.deleteOne({ _id: companyId });
        return { message: 'Developer Company deleted successfully.' };
    } else {
        // Employee logic
        if (company.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit deletion requests for their own records.');
        }
        
        const action = await pendingActionService.createPendingAction('DeveloperCompany', companyId, 'DELETE', null, user);
     return { message: 'Deletion request submitted for Admin approval.', pendingAction: action };
    }
};