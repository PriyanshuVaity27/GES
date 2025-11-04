import { Contact } from '../models/Contact.model.js'; 
import * as pendingActionService from './pendingAction.service.js'; // Assuming this service exists

// --- Helper: RBAC Filter Generator (Internal) ---
const generateRbacFilter = (user) => {
    if (user.role === 'admin') {
        return {}; 
    }
    return {
        $or: [
            { created_by: user._id }, 
            { owner_boss_id: user.boss_id }
        ]
    };
};

// --- Helper: Clean update data (removes internal/protected fields) ---
const cleanUpdateData = (data) => {
    const cleanedData = { ...data };
    delete cleanedData.__v;
    delete cleanedData._id;
    delete cleanedData.type; 
    delete cleanedData.created_by;
    delete cleanedData.owner_boss_id;
    delete cleanedData.is_pending;
    return cleanedData;
};

// -----------------------------------------------------------------------------------

// C: CREATE Contact - Maps to POST /api/contacts
export const createContact = async (contactData, user) => {
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;
    
    const validTypes = ['Client', 'Developer', 'Individual Owner', 'Broker', 'Other'];
    if (!contactData.type || !validTypes.includes(contactData.type)) {
        throw new Error(`Invalid or missing contact type. Must be one of: ${validTypes.join(', ')}.`);
    }

    const newContact = await Contact.create({
        ...contactData,
        created_by: user._id, 
        last_updated_by: user._id, 
        owner_boss_id: ownerBossId
    });
    return newContact;
};


// R: READ All Contacts
export const getAllContacts = async (user, typeFilterValue) => {
    const filter = generateRbacFilter(user);
    if (typeFilterValue) {
        filter.type = typeFilterValue;
    }
    const contacts = await Contact.find(filter).sort({ last_name: 1, first_name: 1 });
    return contacts;
};

// R: READ Single Contact
export const getContactById = async (contactId, user) => {
    const rbacFilter = generateRbacFilter(user);
    const contact = await Contact.findOne({ _id: contactId, ...rbacFilter });
    
    if (!contact) {
        throw new Error('Contact not found or access denied.'); 
    }
    return contact;
};

// -----------------------------------------------------------------------------------

// U: UPDATE Contact - Maps to PUT /api/contacts/:id
export const updateContact = async (contactId, updateData, user) => {
    // 1. Find the contact document (loads the correct discriminator schema)
    const contact = await Contact.findById(contactId);

    if (!contact) throw new Error('Contact not found.');

    const metadata = { 
        ...cleanUpdateData(updateData),
        last_updated_by: user._id 
    };

    if (user.role === 'admin') {
        // --- ADMIN FLOW: Direct Update using Find-Modify-Save pattern ---
        
        // 2. Apply updates directly to the Mongoose document instance
        Object.assign(contact, metadata);
        
        // CRITICAL FIX: Explicitly mark nested path as modified. 
        // This is mandatory for Mongoose to save changes inside location_details.
        if (metadata.location_details) {
            contact.markModified('location_details');
        }
        
        // 3. Save the document. This reliably triggers all discriminator-specific validation 
        // (e.g., ensuring Client's company_name/industry are present) and saves the changes.
        const updatedContact = await contact.save();
        return updatedContact;

    } else {
        // --- EMPLOYEE FLOW: Submit Request for Approval (No Change) ---
        
        // Check for concurrency lock (is_pending)
        if (contact.is_pending) {
            throw new Error('Permission denied. This contact is already pending an approval request.');
        }

        // Only the creator can initiate an update request
        if (contact.created_by.toString() !== user._id.toString()) { 
            throw new Error('Permission denied. Employees can only submit update requests for their own records.');
        }
        
        // 1. Submit update request via Pending Action Service 
        const action = await pendingActionService.createPendingAction('Contact', contactId, 'UPDATE', metadata, user);

        // 2. Mark the original document as pending to lock it
        await Contact.findByIdAndUpdate(contactId, { is_pending: true });
        
        return { message: 'Update request submitted for Admin approval.', pendingAction: action };
    }
};

// -----------------------------------------------------------------------------------

// D: DELETE Contact - Maps to DELETE /api/contacts/:id
export const deleteContact = async (contactId, user) => {
    const contact = await Contact.findById(contactId);

    if (!contact) throw new Error('Contact not found.');

    if (user.role === 'admin') {
        // Admin deletes directly (safe to use deleteOne or findByIdAndDelete here)
        const result = await Contact.deleteOne({ _id: contactId });
        if (result.deletedCount === 0) throw new Error('Failed to delete Contact.');
        return { message: 'Contact deleted successfully.' };
    } else {
        // Employee logic: Submit Request for Approval (No Change)
        
        // Check for concurrency lock (is_pending)
        if (contact.is_pending) {
            throw new Error('Permission denied. This contact is already pending an approval request.');
        }

        // Only the creator can initiate a deletion request
        if (contact.created_by.toString() !== user._id.toString()) { 
            throw new Error('Permission denied. Employees can only submit deletion requests for their own records.');
        }
        
        // 1. Submit deletion request via Pending Action Service
        const action = await pendingActionService.createPendingAction('Contact', contactId, 'DELETE', null, user);

        // 2. Mark the original document as pending to block further changes
        await Contact.findByIdAndUpdate(contactId, { is_pending: true });

        return { message: 'Deletion request submitted for Admin approval.', pendingAction: action };
    }
};