// server/src/services/pendingAction.service.js

import PendingAction from '../models/PendingAction.model.js';
import mongoose from 'mongoose';

// Import ALL root models needed for execution (must match exports in model files)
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

// Helper function to get model instance
const getModel = (entityType) => {
    const Model = ModelMap[entityType];
    if (!Model) {
        const error = new Error(`Model not found for type: ${entityType}`);
        error.status = 500;
        throw error;
    }
    return Model;
};


// C: CREATE a new Pending Action (Called by employee service layer)
export const createPendingAction = async (entityType, entityId, actionType, requestedData, user) => {
    
    // Check if another PENDING action already exists for this document
    const existingPending = await PendingAction.findOne({ related_id: entityId, status: 'PENDING' });
    if (existingPending) {
        const error = new Error('A PENDING request already exists for this document. Cannot submit another one.');
        error.status = 409; // Conflict
        throw error;
    }
    
    // 1. Create the action
    // Extract remark before structuring the changes payload
    const { remark, ...changes } = requestedData;

    const newAction = await PendingAction.create({
        related_to: entityType,
        related_id: entityId,
        action_type: actionType,
        // Only store actual changes for UPDATE action type
        requested_changes: actionType === 'UPDATE' ? changes : {}, 
        requestedBy: user._id, 
        assigned_to: user.boss_id, // Boss ID (Admin) from the user token
        remark: remark 
    });

    // 2. Mark the original document as pending review
    const Model = getModel(entityType);
    
    // NOTE: This assumes all your models use the simple camelCase 'isPending' field for workflow.
    await Model.findByIdAndUpdate(entityId, { $set: { isPending: true } }); 
    
    return newAction;
};

// U: ADMIN APPROVE/REJECT Action (Execution logic)
export const updatePendingActionStatus = async (actionId, status, adminUser) => {
    
    // 1. Initial Permission and Status Check
    if (adminUser.role !== 'admin') {
        const error = new Error('Permission denied. Only Admin can approve or reject pending actions.');
        error.status = 403;
        throw error;
    }

    const action = await PendingAction.findById(actionId);

    if (!action) {
        const error = new Error('Pending action not found.');
        error.status = 404;
        throw error;
    }
    if (action.status !== 'PENDING') {
        const error = new Error(`Action is already ${action.status}.`);
        error.status = 400;
        throw error;
    }

    const Model = getModel(action.related_to);
    const originalDocument = await Model.findById(action.related_id);


    if (status === 'APPROVED') {
        if (action.action_type === 'UPDATE') {
            // Execute the update on the original document
            // Clear isPending flag upon successful update
            await Model.findByIdAndUpdate(action.related_id, 
                { ...action.requested_changes, isPending: false }, 
                { new: true, runValidators: true }
            );
        } else if (action.action_type === 'DELETE') {
            // Execute the deletion
            if (originalDocument) {
                await Model.deleteOne({ _id: action.related_id });
            }
        }
        
        action.status = 'APPROVED';

    } else if (status === 'REJECTED') {
        action.status = 'REJECTED';

        // Clear the 'isPending' flag on the original document for REJECTION
        if (originalDocument) {
            await Model.findByIdAndUpdate(action.related_id, { $set: { isPending: false } });
        }
    } else {
        const error = new Error('Invalid status update provided.');
        error.status = 400;
        throw error;
    }
    
    // Save the final action status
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
    
    return await PendingAction.find(filter)
        // Populate the 'requestedBy' field to display the username on the frontend
        .populate('requestedBy', 'username') 
        .sort({ createdAt: 1 });
};