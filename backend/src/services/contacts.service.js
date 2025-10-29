// server/src/services/contacts.service.js

import { Contact } from '../models/Contact.model.js';
import * as pendingActionService from './pendingAction.service.js';

// --- Helper: RBAC Filter Generator (Internal, so NO 'export') ---
const generateRbacFilter = (user) => {
    if (user.role === 'admin') {
        return {}; // Admin sees EVERYTHING
    }
    // Employee sees their own records OR their boss's records
    return {
        $or: [
            { createdBy: user._id },
            { ownerBossId: user.boss_id }
        ]
    };
};

// --- CRUD Operations ---

// C: CREATE Contact
export const createContact = async (contactData, user) => {
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;
    
    const validTypes = ['Client', 'Developer', 'IndividualOwner', 'Broker', 'Other'];
    if (!contactData.contact_type || !validTypes.includes(contactData.contact_type)) {
        throw new Error(`Invalid or missing contact_type. Must be one of: ${validTypes.join(', ')}.`);
    }

    const newContact = await Contact.create({
        ...contactData,
        createdBy: user._id,
        ownerBossId: ownerBossId
    });
    return newContact;
};


// R: READ All Contacts
export const getAllContacts = async (user, contactType) => {
    const rbacFilter = generateRbacFilter(user);
    const filter = { ...rbacFilter };
    
    if (contactType) {
        filter.contact_type = contactType;
    }

    const contacts = await Contact.find(filter).sort({ createdAt: -1 });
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

// U: UPDATE Contact
export const updateContact = async (contactId, updateData, user) => {
    const contact = await Contact.findById(contactId);

    if (!contact) throw new Error('Contact not found.');

    if (user.role === 'admin') {
        // Admin updates directly - returns the updated document
        return Contact.findByIdAndUpdate(contactId, updateData, { new: true, runValidators: true });
    } else {
        // Employee logic
        if (contact.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit update requests for their own records.');
        }
        
        const action = await pendingActionService.createPendingAction('Contact', contactId, 'UPDATE', updateData, user);
        // Return an object that the controller can identify
        // --- FIX: Removed typo "s " ---
        return { message: 'Update request submitted for Admin approval.', pendingAction: action };
    }
};

// D: DELETE Contact
export const deleteContact = async (contactId, user) => {
    const contact = await Contact.findById(contactId);

    if (!contact) throw new Error('Contact not found.');

    if (user.role === 'admin') {
        // Admin deletes directly
        await Contact.deleteOne({ _id: contactId });
        return { message: 'Contact deleted successfully.' };
    } else {
        // Employee logic
        if (contact.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit deletion requests for their own records.');
        }
        
        const action = await pendingActionService.createPendingAction('Contact', contactId, 'DELETE', null, user);
        // Return an object that the controller can identify
        // --- FIX: Removed typo "s " ---
         return { message: 'Deletion request submitted for Admin approval.', pendingAction: action };
    }
};