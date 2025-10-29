import PendingAction from '../models/PendingAction.model.js';
// Import ALL root models to perform execution
// Note the mix of default and named imports to match your model files
import { Contact } from '../models/Contact.model.js'; 
import Lead from '../models/Lead.model.js';
import { DeveloperCompany } from '../models/DeveloperCompany.model.js'; 
import { Project } from '../models/Project.model.js'; 
import { Inventory } from '../models/Inventory.model.js'; 
import Land from '../models/Land.model.js';

// Map entity names to their respective Mongoose model
const ModelMap = {
    'Contact': Contact,
    'Lead': Lead,
    'DeveloperCompany': DeveloperCompany,
    'Project': Project,
    'Inventory': Inventory,
    'Land': Land,
};


// C: CREATE a new Pending Action (Called by employee service layer)
export const createPendingAction = async (entityType, entityId, actionType, requestedData, user) => {
    
    // Check if another PENDING action already exists for this document
    const existingPending = await PendingAction.findOne({ related_id: entityId, status: 'PENDING' });
    if (existingPending) {
        throw new Error('A PENDING request already exists for this document.');
    }
    
    // 1. Create the action
    const newAction = await PendingAction.create({
        related_to: entityType,
        related_id: entityId,
        action_type: actionType,
        requested_changes: actionType === 'UPDATE' ? requestedData : {}, 
        requestedBy: user._id,
        assigned_to: user.boss_id, 
        remark: requestedData.remark // Use remark if present
    });

    // 2. Mark the original document as pending review
    const Model = ModelMap[entityType];
    if (Model) {
        // Use $set to ensure only isPending is updated
        await Model.findByIdAndUpdate(entityId, { $set: { isPending: true } });
    }
    
    return newAction;
};

// U: ADMIN APPROVE/REJECT Action (Execution logic)
export const updatePendingActionStatus = async (actionId, status, adminUser) => {
    if (adminUser.role !== 'admin') {
        throw new Error('Only Admin can approve or reject pending actions.');
    }

    const action = await PendingAction.findById(actionId);

    if (!action) throw new Error('Pending action not found.');
    if (action.status !== 'PENDING') throw new Error(`Action is already ${action.status}.`);

    const Model = ModelMap[action.related_to];
    if (!Model) throw new Error(`Model not found for type: ${action.related_to}`);

    if (status === 'APPROVED') {
        if (action.action_type === 'UPDATE') {
            // 1. Execute the update on the original document
            await Model.findByIdAndUpdate(action.related_id, action.requested_changes, { new: true, runValidators: true });
        } else if (action.action_type === 'DELETE') {
            // 2. Execute the deletion
            await Model.deleteOne({ _id: action.related_id });
        }
        
        // 3. Update the pending action status
        action.status = 'APPROVED';

    } else if (status === 'REJECTED') {
        action.status = 'REJECTED';
    } else {
        throw new Error('Invalid status update provided.');
    }
    
    // 4. Clear the 'isPending' flag on the original document if it was not deleted
    if (action.action_type !== 'DELETE') {
        await Model.findByIdAndUpdate(action.related_id, { $set: { isPending: false } });
    }

    await action.save();
    return action;
};

// R: READ Pending Actions (Admin sees ALL PENDING; Employee sees only their own requests)
export const getAllPendingActions = async (user) => {
    let filter = { status: 'PENDING' }; // Default view is PENDING
    
    if (user.role === 'employee') {
        // Employee only sees requests THEY made
        filter.requestedBy = user._id;
    }
    // Admin sees all PENDING actions
    
    return await PendingAction.find(filter)
        // Populate fields to show details on the Admin dashboard
        .populate('requestedBy', 'username') 
        .sort({ createdAt: 1 });
};