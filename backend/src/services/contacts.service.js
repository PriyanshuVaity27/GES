// server/src/services/contacts.service.js

const { Contact } = require('../models/Contact.model');
const pendingActionService = require('./pendingAction.service'); // <-- REQUIRED for final RBAC integration

// --- Helper: RBAC Filter Generator (The Visibility Rule) ---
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

// C: CREATE Contact (Handles all 5 types based on input data)
const createContact = async (contactData, user) => {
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


// R: READ All Contacts (Filters by RBAC and optional type)
const getAllContacts = async (user, contactType) => {
    const rbacFilter = generateRbacFilter(user);
    const filter = { ...rbacFilter };
    
    if (contactType) {
        filter.contact_type = contactType;
    }

    const contacts = await Contact.find(filter).sort({ createdAt: -1 });
    return contacts;
};

// R: READ Single Contact (Ensures user has visibility)
const getContactById = async (contactId, user) => {
    const rbacFilter = generateRbacFilter(user);
    const contact = await Contact.findOne({ _id: contactId, ...rbacFilter });
    
    if (!contact) {
        throw new Error('Contact not found or access denied.');
    }
    return contact;
};

// U: UPDATE Contact (Integrated Logic)
const updateContact = async (contactId, updateData, user) => {
    const contact = await Contact.findById(contactId);

    if (!contact) throw new Error('Contact not found.');

    if (user.role === 'admin') {
        // Admin updates directly
        return Contact.findByIdAndUpdate(contactId, updateData, { new: true, runValidators: true });
    } else {
        // Employee logic: Only submit request on their own record
        if (contact.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit update requests for their own records.');
        }
        
        // --- FINAL INTEGRATION: Create Pending Action ---
        const action = await pendingActionService.createPendingAction('Contact', contactId, 'UPDATE', updateData, user);
        return { message: 'Update request submitted for Admin approval.', pendingAction: action };
    }
};

// D: DELETE Contact (Integrated Logic)
const deleteContact = async (contactId, user) => {
    const contact = await Contact.findById(contactId);

    if (!contact) throw new Error('Contact not found.');

    if (user.role === 'admin') {
        // Admin deletes directly
        await Contact.deleteOne({ _id: contactId });
        return { message: 'Contact deleted successfully.' };
    } else {
        // Employee logic: Only submit request on their own record
        if (contact.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit deletion requests for their own records.');
        }
        
        // --- FINAL INTEGRATION: Create Pending Action ---
        // Pass null for data since it's a deletion
        const action = await pendingActionService.createPendingAction('Contact', contactId, 'DELETE', null, user);
        return { message: 'Deletion request submitted for Admin approval.', pendingAction: action };
    }
};

module.exports = {
    createContact,
    getAllContacts,
    getContactById,
    updateContact,
    deleteContact
};