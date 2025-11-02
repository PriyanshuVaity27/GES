// server/src/services/pendingAction.service.js
import PendingAction from '../models/PendingAction.model.js';
// The following imports assume these models are correctly defined and exported:
import { Contact } from '../models/Contact.model.js'; 
import Lead from '../models/Lead.model.js';
import { DeveloperCompany } from '../models/DeveloperCompany.model.js'; 
import { Project } from '../models/Project.model.js'; 
import { Inventory } from '../models/Inventory.model.js'; 
import Land from '../models/Land.model.js';

// Map entity names to their respective Mongoose model (Exported model names must be consistent)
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
    // Remove the 'remark' from requestedData before using it for the requested_changes object, 
    // as it might contain data not belonging to the schema update.
    const { remark, ...changes } = requestedData;

    const newAction = await PendingAction.create({
        related_to: entityType,
        related_id: entityId,
        action_type: actionType,
        // Only store actual changes for UPDATE action type
        requested_changes: actionType === 'UPDATE' ? changes : {}, 
        requestedBy: user._id,
        // ASSUMPTION: user.boss_id is the Admin/Manager ID who handles approval
        assigned_to: user.boss_id, 
        remark: remark // Use the separated remark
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
    // 1. Initial Permission and Status Check
    if (adminUser.role !== 'admin') {
        throw new Error('Only Admin can approve or reject pending actions.');
    }

    const action = await PendingAction.findById(actionId);

    if (!action) throw new Error('Pending action not found.');
    if (action.status !== 'PENDING') throw new Error(`Action is already ${action.status}.`);

    const Model = ModelMap[action.related_to];
    if (!Model) throw new Error(`Model not found for type: ${action.related_to}`);

    // Get the original document to clear the flag later (if not deleting)
    const originalDocument = await Model.findById(action.related_id);
    // If the original document is already gone and we aren't approving a DELETE, throw error
    if (!originalDocument && action.action_type !== 'DELETE') {
        throw new Error('Original document no longer exists.');
    }


    if (status === 'APPROVED') {
        if (action.action_type === 'UPDATE') {
            // 2a. Execute the update on the original document
            // Set 'isPending: false' to clear the flag upon successful update
            await Model.findByIdAndUpdate(action.related_id, 
                { ...action.requested_changes, isPending: false }, // Clear flag on UPDATE success
                { new: true, runValidators: true }
            );
        } else if (action.action_type === 'DELETE') {
            // 2b. Execute the deletion
            await Model.deleteOne({ _id: action.related_id });
            // Since the document is deleted, no need to clear the flag.
        }
        
        // 3. Update the pending action status
        action.status = 'APPROVED';

    } else if (status === 'REJECTED') {
        action.status = 'REJECTED';

        // 4a. Clear the 'isPending' flag on the original document for REJECTION
        if (originalDocument) {
             await Model.findByIdAndUpdate(action.related_id, { $set: { isPending: false } });
        }
    } else {
        throw new Error('Invalid status update provided.');
    }
    
    // 5. Save the final action status
    await action.save();
    return action;
};

// R: READ Pending Actions (Admin sees ALL PENDING; Employee sees only their own requests)
export const getAllPendingActions = async (user) => {
    let filter = { status: 'PENDING' }; // Default view is PENDING
    
    // Admins need to see all PENDING actions
    if (user.role === 'employee') {
        // Employee only sees requests THEY made
        filter.requestedBy = user._id;
    } 
    // If the user is a manager (not admin/employee), they might need another filter here
    // based on assigned_to, but sticking to admin/employee roles based on your code.
    
    return await PendingAction.find(filter)
        // Populate fields to show details on the Admin dashboard
        .populate('requestedBy', 'username') 
        .sort({ createdAt: 1 });
};