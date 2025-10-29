// server/src/controllers/contacts.controller.js
import * as contactsService from '../services/contacts.service.js'; // <-- CHANGED

// @desc    CREATE a Contact (All 5 Types)
// @route   POST /api/contacts
export const createContact = async (req, res, next) => { // <-- Added 'export'
    try {
        const newContact = await contactsService.createContact(req.body, req.user);
        res.status(201).json({ 
            message: `Contact (${newContact.contact_type}) created.`,
            contact: newContact 
        });
    } catch (error) {
        next(error); 
    }
};

// @desc    GET All Contacts (Filtered by RBAC & optional ?type=)
// @route   GET /api/contacts
export const getContacts = async (req, res, next) => { // <-- Added 'export'
    try {
        const contactType = req.query.type; 
        const contacts = await contactsService.getAllContacts(req.user, contactType);
        res.status(200).json(contacts);
    } catch (error) {
        next(error);
    }
};

// @desc    GET Single Contact
// @route   GET /api/contacts/:id
export const getContact = async (req, res, next) => { // <-- Added 'export'
    try {
        const contact = await contactsService.getContactById(req.params.id, req.user);
        res.status(200).json(contact);
    } catch (error) {
        next(error);
    }
};

// @desc    UPDATE a Contact
// @route   PUT /api/contacts/:id
export const updateContact = async (req, res, next) => { // <-- Added 'export'
    try {
        const result = await contactsService.updateContact(req.params.id, req.body, req.user);
        
        // --- FIX: Handle different service responses (Admin vs Employee) ---
        if (result.pendingAction) {
            // Employee submitted a request
            res.status(202).json({ // 202 "Accepted"
                message: result.message,
                pendingAction: result.pendingAction
            });
        } else {
            // Admin updated directly
            res.status(200).json({
                message: `Contact updated successfully.`,
                contact: result // 'result' is the updatedContact
            });
        }
    } catch (error) {
        if (error.message.includes('Permission denied')) {
             return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

// @desc    DELETE a Contact
// @route   DELETE /api/contacts/:id
export const deleteContact = async (req, res, next) => { // <-- Added 'export'
    try {
        const result = await contactsService.deleteContact(req.params.id, req.user);

        // --- FIX: Differentiate status code for pending vs. immediate ---
        if (result.pendingAction) {
            res.status(202).json(result); // 202 "Accepted"
        } else {
            res.status(200).json(result); // 200 "OK"
        }
    } catch (error) {
         if (error.message.includes('Permission denied')) {
             return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

// module.exports = { ... }; // <-- REMOVED