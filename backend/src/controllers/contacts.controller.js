// server/src/controllers/contacts.controller.js
const contactsService = require('../services/contacts.service');

// @desc    CREATE a Contact (All 5 Types)
// @route   POST /api/contacts
const createContact = async (req, res, next) => {
    try {
        const newContact = await contactsService.createContact(req.body, req.user);
        res.status(201).json({ 
            message: `Contact (${newContact.contact_type}) created.`,
            contact: newContact 
        });
    } catch (error) {
        // Passes validation/missing field errors to Express error handler
        next(error); 
    }
};

// @desc    GET All Contacts (Filtered by RBAC & optional ?type=)
// @route   GET /api/contacts
const getContacts = async (req, res, next) => {
    try {
        // Retrieves the type from the URL query: /api/contacts?type=Client
        const contactType = req.query.type; 
        const contacts = await contactsService.getAllContacts(req.user, contactType);
        res.status(200).json(contacts);
    } catch (error) {
        next(error);
    }
};

// @desc    GET Single Contact
// @route   GET /api/contacts/:id
const getContact = async (req, res, next) => {
    try {
        const contact = await contactsService.getContactById(req.params.id, req.user);
        res.status(200).json(contact);
    } catch (error) {
        next(error);
    }
};

// @desc    UPDATE a Contact
// @route   PUT /api/contacts/:id
const updateContact = async (req, res, next) => {
    try {
        const updatedContact = await contactsService.updateContact(req.params.id, req.body, req.user);
        res.status(200).json({
            message: `Contact updated successfully.`,
            contact: updatedContact
        });
    } catch (error) {
        // Handle explicit RBAC permission errors
        if (error.message.includes('Permission denied') || error.message.includes('Admin approval')) {
             return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

// @desc    DELETE a Contact
// @route   DELETE /api/contacts/:id
const deleteContact = async (req, res, next) => {
    try {
        const result = await contactsService.deleteContact(req.params.id, req.user);
        res.status(200).json(result);
    } catch (error) {
         if (error.message.includes('Permission denied') || error.message.includes('Admin approval')) {
             return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

module.exports = { createContact, getContacts, getContact, updateContact, deleteContact };