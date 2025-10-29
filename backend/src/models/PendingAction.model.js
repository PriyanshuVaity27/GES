// server/src/models/PendingAction.model.js
import mongoose from 'mongoose'; // <-- CHANGED

const pendingActionSchema = new mongoose.Schema({
    // Entity being affected
    related_to: { 
        type: String, 
        required: true,
        // Must match the ModelMap keys and the 'isPending' flag trigger in other models
        enum: ['Lead', 'Contact', 'DeveloperCompany', 'Project', 'Inventory', 'Land']
    },
    related_id: { // The ObjectId of the document being modified
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: 'related_to' // Dynamic reference to the original document
    },
    
    // Action requested by the employee
  _action_type: {
        type: String,
        required: true,
        enum: ['UPDATE', 'DELETE']
    },
    
    // The requested changes (for UPDATE actions)
    requested_changes: { 
        type: mongoose.Schema.Types.Mixed, // Stores the JSON payload of the update
        default: {}
    },
    
    // Status of the request
    status: {
        type: String,
        enum: ['PENDING', 'APPROVED', 'REJECTED'],
       default: 'PENDING'
    },
    remark: { type: String }, // Employee or Admin notes

    // Who requested it
    requestedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    // Who is responsible for reviewing it (Admin/Boss ID)
assigned_to: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    }
}, { timestamps: true });

const PendingAction = mongoose.model('PendingAction', pendingActionSchema);

export default PendingAction; // <-- CHANGED