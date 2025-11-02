import { Contact } from '../models/Contact.model.js'; 
// Assuming this service exists to handle workflow requests
import * as pendingActionService from './pendingAction.service.js'; 

// --- Helper: RBAC Filter Generator (Internal) ---
/**
 * Generates the Mongoose filter for RBAC access control based on user role.
 * - Admins get an empty filter (see all).
 * - Employees see records they created OR records owned by their boss.
 * * Assumes 'user' object is populated by 'protect' middleware.
 * Uses snake_case fields ('created_by', 'owner_boss_id') to match the Mongoose schema.
 */
const generateRbacFilter = (user) => {
    // If the user is an admin, they see everything.
    if (user.role === 'admin') {
        return {}; 
    }
    
    // For non-admin roles (e.g., employee), filter by ownership or delegated authority
    return {
        $or: [
            // Records created by the current user
            { created_by: user._id }, 
            // Records assigned to the current user's boss (for visibility/approval)
            { owner_boss_id: user.boss_id }
        ]
    };
};

// --- CRUD Operations ---

// C: CREATE Contact - Maps to POST /api/contacts
// Automatically populates created_by and last_updated_by using user from 'protect' middleware.
export const createContact = async (contactData, user) => {
    // Determine the user's superior for routing (if user is Admin, they are their own 'boss')
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;
    
    // The list of valid types MUST match the Mongoose enum list exactly.
    const validTypes = ['Client', 'Developer', 'Individual Owner', 'Broker', 'Other'];

    // Input Validation: Check that a valid discriminator 'type' is provided by the frontend form.
    // This prevents database errors related to invalid types.
    if (!contactData.type || !validTypes.includes(contactData.type)) {
        throw new Error(`Invalid or missing contact type. Must be one of: ${validTypes.join(', ')}.`);
    }

    const newContact = await Contact.create({
        ...contactData,
        // AUTOMATICALLY ASSIGNMENT (User ID comes from the 'req.user' object via middleware)
        created_by: user._id, 
        last_updated_by: user._id, // Set initial editor as the creator
        owner_boss_id: ownerBossId
    });
    return newContact;
};


// R: READ All Contacts (Filtered by RBAC and optional Type) - Maps to GET /api/contacts
export const getAllContacts = async (user, typeFilterValue) => {
    // Apply role-based filtering first
    const filter = generateRbacFilter(user);
    
    // Apply optional type filtering (from ?type=query param)
    if (typeFilterValue) {
        filter.type = typeFilterValue;
    }

    // Sort by name for user-friendly listing
    const contacts = await Contact.find(filter).sort({ last_name: 1, first_name: 1 });
    return contacts;
};

// R: READ Single Contact (Filtered by RBAC) - Maps to GET /api/contacts/:id
export const getContactById = async (contactId, user) => {
    // Apply role-based filtering to ensure the user has permission to view this record
    const rbacFilter = generateRbacFilter(user);
    const contact = await Contact.findOne({ _id: contactId, ...rbacFilter });
    
    if (!contact) {
        throw new Error('Contact not found or access denied.');
    }
    return contact;
};


// U: UPDATE Contact - Maps to PUT /api/contacts/:id
// Handles Admin direct update vs. Employee pending workflow + sets last_updated_by.
export const updateContact = async (contactId, updateData, user) => {
    const contact = await Contact.findById(contactId);

    if (!contact) throw new Error('Contact not found.');

    // Prepare the update payload, including the ID of the user performing the action
    const metadata = { 
        ...updateData,
        last_updated_by: user._id 
    };

    if (user.role === 'admin') {
        // Admin updates directly, bypassing workflow
        return Contact.findByIdAndUpdate(
            contactId, 
            metadata, 
            { new: true, runValidators: true }
        );
    } else {
        // Employee logic: Only the creator can initiate an update request
        if (contact.created_by.toString() !== user._id.toString()) { 
            throw new Error('Permission denied. Employees can only submit update requests for their own records.');
        }
        
        // Submit update request via Pending Action Service 
        const action = await pendingActionService.createPendingAction('Contact', contactId, 'UPDATE', metadata, user);
        return { message: 'Update request submitted for Admin approval.', pendingAction: action };
    }
};

// D: DELETE Contact - Maps to DELETE /api/contacts/:id
// Handles Admin direct deletion vs. Employee pending workflow.
export const deleteContact = async (contactId, user) => {
    const contact = await Contact.findById(contactId);

    if (!contact) throw new Error('Contact not found.');

    if (user.role === 'admin') {
        // Admin deletes directly
        const result = await Contact.deleteOne({ _id: contactId });
        if (result.deletedCount === 0) throw new Error('Failed to delete Contact.');
        return { message: 'Contact deleted successfully.' };
    } else {
        // Employee logic: Only the creator can initiate a deletion request
        if (contact.created_by.toString() !== user._id.toString()) { 
            throw new Error('Permission denied. Employees can only submit deletion requests for their own records.');
        }
        
        // Submit deletion request via Pending Action Service
        const action = await pendingActionService.createPendingAction('Contact', contactId, 'DELETE', null, user);
        return { message: 'Deletion request submitted for Admin approval.', pendingAction: action };
    }
};
