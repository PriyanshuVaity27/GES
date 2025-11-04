// server/src/services/developerCompany.service.js

import { DeveloperCompany } from '../models/DeveloperCompany.model.js'; // Base model import
import * as pendingActionService from './pendingAction.service.js';

// --- Helper Functions ---

/**
 * Generates the MongoDB filter based on the user's role (Employee visibility rule).
 * Admin sees all records; Employee sees their own records or their boss's records.
 */
const generateRbacFilter = (user) => {
    if (user.role === 'admin') {
        return {}; // Admin sees all
    }
    return {
        $or: [
            { created_by: user._id }, // Filter by creator ID
            { owner_boss_id: user.boss_id } // Filter by boss's ID
        ]
    };
};

/**
 * Helper to get the specific Mongoose model instance based on the discriminator string.
 */
const getSpecificDeveloperModel = (type) => {
    // Access the specific discriminator model from the base model's static list
    const Model = DeveloperCompany.discriminators[type];
    if (!Model) {
        const error = new Error(`Model instance not found for type: ${type}.`);
        error.status = 400; // Bad Request
        throw error;
    }
    return Model;
};

// --- CRUD Operations ---

// C: CREATE Developer Company 
export const createDeveloperCompany = async (developerData, user) => {
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;
    const developerType = developerData.developer_type;
    
    // Finalized list of unique discriminator names
    const validTypes = ['DeveloperCorporate', 'DeveloperCoworking', 'DeveloperWarehouse', 'DeveloperMall'];
    if (!developerType || !validTypes.includes(developerType)) {
        throw new Error(`Invalid or missing developer_type. Must be one of: ${validTypes.join(', ')}.`);
    }
    
    try {
        // FIX: Access the specific Discriminator Model instance
        const SpecificModel = getSpecificDeveloperModel(developerType);

        // Instantiate the specific model class for proper validation and discriminator enforcement
        const newDeveloper = new SpecificModel({
            ...developerData,
            created_by: user._id, // Set the creator
            owner_boss_id: ownerBossId, // Set the boss/admin ID
            is_pending: user.role !== 'admin' // Set pending status if not admin
        });

        await newDeveloper.save();
        return newDeveloper;
        
    } catch (error) {
        if (error.code === 11000) {
            throw new Error('Developer company creation failed: A record with this unique field already exists.');
        }
        throw error; // Let the controller handle validation/other errors
    }
};


// R: READ All Developers
export const getAllDeveloperCompanies = async (user, developerType) => { 
    const filter = generateRbacFilter(user);
    
    if (developerType) {
        // Filter by specific discriminator type
        filter.developer_type = developerType;
    }

    const developers = await DeveloperCompany.find(filter).sort({ name: 1 });
    return developers;
};

// R: READ Single Developer
export const getDeveloperCompanyById = async (developerId, user) => { 
    if (!mongoose.Types.ObjectId.isValid(developerId)) {
        throw new Error('Invalid Developer ID format.');
    }
    
    const rbacFilter = generateRbacFilter(user);
    const developer = await DeveloperCompany.findOne({ _id: developerId, ...rbacFilter });
    
    if (!developer) {
        throw new Error('Developer not found or access denied.');
    }
    
    return developer;
};


// U: UPDATE Developer (Integrated Logic)
export const updateDeveloperCompany = async (developerId, updateData, user) => { 
    if (updateData.developer_type) {
        throw new Error('Cannot change the developer type after creation.');
    }
    
    const developer = await DeveloperCompany.findById(developerId);
    if (!developer) throw new Error('Developer not found.');
    
    // Check ownership using the correct snake_case field
    const isCreator = developer.created_by.toString() === user._id.toString(); 

    if (user.role === 'admin') {
        // Admin updates directly
        return DeveloperCompany.findByIdAndUpdate(developerId, updateData, { new: true, runValidators: true });
    } else if (isCreator) {
        // Employee logic: Creator submits update requests 
        const action = await pendingActionService.createPendingAction('DeveloperCompany', developerId, 'UPDATE', updateData, user);
        return { message: 'Update request submitted for Admin approval.', isPending: true, pendingAction: action };
    } else {
        throw new Error('Permission denied. You can only submit updates for records you created.');
    }
};

// D: DELETE Developer (Integrated Logic)
export const deleteDeveloperCompany = async (developerId, user) => { 
    const developer = await DeveloperCompany.findById(developerId);
    if (!developer) throw new Error('Developer not found.');
    
    // Check ownership using the correct snake_case field
    const isCreator = developer.created_by.toString() === user._id.toString();

    if (user.role === 'admin') {
        // Admin deletes directly
        const result = await DeveloperCompany.deleteOne({ _id: developerId });
        if (result.deletedCount === 0) throw new Error('Failed to delete Developer.');
        return { message: 'Developer deleted successfully.', isPending: false };
    } else if (isCreator) {
        // Employee logic: Creator submits deletion requests
        const action = await pendingActionService.createPendingAction('DeveloperCompany', developerId, 'DELETE', null, user);
        return { message: 'Deletion request submitted for Admin approval.', isPending: true, pendingAction: action };
    } else {
        throw new Error('Permission denied. You can only submit deletions for records you created.');
    }
};