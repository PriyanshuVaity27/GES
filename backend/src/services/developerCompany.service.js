import { DeveloperCompany } from '../models/DeveloperCompany.model.js'; 
import mongoose from 'mongoose';

// =====================================================================
// HELPER: RBAC Filter Generator
// =====================================================================

const generateRbacFilter = (user) => {
    // Note: Assuming 'boss_id' is present on the user object for non-admins
    if (user.role === 'admin') {
        return {}; // Admin sees all
    }
    
    // Employee/Manager sees their own records or records delegated to their boss
    return {
        $or: [
            { createdBy: user._id },
            // If the user has a boss_id, they can see records where they are the 'ownerBossId'
            ...(user.boss_id ? [{ ownerBossId: user.boss_id }] : []) 
        ]
    };
};

// =====================================================================
// CRUD Operations
// =====================================================================

/**
 * C: CREATE Developer Company
 */
export const createDeveloper = async (developerData, user) => {
    // Determine the ownerBossId (Admin is their own boss for delegation)
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;
    
    // Ensure developer_type is a valid discriminator key
    const developerType = developerData.developer_type;
    if (!developerType || !Developer.discriminators[developerType]) {
        throw new Error(`Invalid or missing developer_type.`);
    }

    try {
        const NewDeveloperModel = Developer.discriminators[developerType];
        
        const newDeveloper = new NewDeveloperModel({
            ...developerData,
            createdBy: user._id,
            ownerBossId: ownerBossId,
            // New records are generally pending unless created by a specific role
            isPending: user.role !== 'admin', 
        });
        
        await newDeveloper.save();
        return newDeveloper;
        
    } catch (error) {
        if (error.code === 11000) {
            throw new Error(`A developer company with this email already exists.`);
        }
        throw new Error(`Validation failed: ${error.message}`);
    }
};


/**
 * R: READ All Developers
 */
export const getAllDevelopers = async (user, developerType) => {
    const filter = generateRbacFilter(user);
    
    if (developerType) {
        filter.developer_type = developerType;
    }

    const developers = await Developer.find(filter).sort({ name: 1 });
    return developers;
};

/**
 * R: READ Single Developer
 */
export const getDeveloperById = async (developerId, user) => {
    if (!mongoose.Types.ObjectId.isValid(developerId)) {
        throw new Error('Invalid Developer ID format.');
    }
    
    const rbacFilter = generateRbacFilter(user);
    
    // Find by ID AND ensure the user has access via the RBAC filter
    const developer = await Developer.findOne({ _id: developerId, ...rbacFilter }); 
    
    if (!developer) {
        throw new Error('Developer not found or access denied.');
    }
    
    return developer;
};


/**
 * U: UPDATE Developer
 */
export const updateDeveloper = async (developerId, updateData, user) => {
    if (updateData.developer_type) {
         throw new Error('Cannot change the developer type after creation.');
    }
    
    const developer = await Developer.findById(developerId);

    if (!developer) throw new Error('Developer not found.');
    
    const isCreator = developer.createdBy.toString() === user._id.toString();

    if (user.role === 'admin') {
        // Admin updates directly
        return Developer.findByIdAndUpdate(developerId, updateData, { 
            new: true, 
            runValidators: true 
        });
    } else if (isCreator) {
        // Employee logic: Creator can only submit update requests (requires the Pending Action Service)
        
        // NOTE: Since the Pending Action Service isn't defined here, we will simulate the update,
        // but in a real app, you would uncomment the following lines:
        
        /* const action = await pendingActionService.createPendingAction(
            'Developer', 
            developerId, 
            'UPDATE', 
            updateData, 
            user
        ); 
        return { message: 'Update request submitted for Admin approval.', pendingAction: action };
        */
        
        // For now, throw an error if the service isn't available
        throw new Error('Permission Denied: Employee updates require a Pending Action Service.');
        
    } else {
        throw new Error('Permission denied. You can only submit updates for records you created.');
    }
};

/**
 * D: DELETE Developer
 */
export const deleteDeveloper = async (developerId, user) => {
    const developer = await Developer.findById(developerId);

    if (!developer) throw new Error('Developer not found.');
    
    const isCreator = developer.createdBy.toString() === user._id.toString();

    if (user.role === 'admin') {
        // Admin deletes directly
        const result = await Developer.deleteOne({ _id: developerId });
        if (result.deletedCount === 0) throw new Error('Failed to delete Developer.');
        return { message: 'Developer deleted successfully.' };
    } else if (isCreator) {
        // Employee logic: Creator can only submit deletion requests (requires the Pending Action Service)
        
        /*
        const action = await pendingActionService.createPendingAction(
            'Developer', 
            developerId, 
            'DELETE', 
            null, 
            user
        ); 
        return { message: 'Deletion request submitted for Admin approval.', pendingAction: action };
        */
        
        throw new Error('Permission Denied: Employee deletions require a Pending Action Service.');
    } else {
        throw new Error('Permission denied. You can only submit deletions for records you created.');
    }
};
