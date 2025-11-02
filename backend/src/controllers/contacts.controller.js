import * as contactsService from '../services/contacts.service.js'; 
import { Contact } from '../models/Contact.model.js'; // Imported for reference but not strictly needed here

// --- Helper to map service errors to HTTP status codes ---
const mapServiceErrorToHttpStatus = (error, res, next) => {
    // 404: Resource Not Found (or intentionally vague access denial)
    if (error.message.includes('not found') || error.message.includes('Invalid or missing contact type')) {
        return res.status(404).json({ message: error.message });
    }
    // 403: Forbidden/Permission Denied (Explicit permission check failure)
    if (error.message.includes('Permission denied') || error.message.includes('access denied')) {
        return res.status(403).json({ message: error.message });
    }
    // Pass other errors (e.g., validation, database connection) to global error handler
    next(error);
};

// @desc    CREATE a Contact (All 5 Types)
// @route   POST /api/contacts
export const createContact = async (req, res, next) => { 
    try {
        // Service handles automatic field population (created_by, last_updated_by)
        const newContact = await contactsService.createContact(req.body, req.user);
        
        // 201 Created successfully
        res.status(201).json({ 
            message: `Contact (${newContact.type}) created.`, 
            contact: newContact 
        });
    } catch (error) {
        // Catch validation errors (e.g., missing required fields) or type errors
        mapServiceErrorToHttpStatus(error, res, next);
    }
};

// @desc    GET All Contacts (Filtered by RBAC & optional ?type=)
// @route   GET /api/contacts
export const getContacts = async (req, res, next) => { 
    try {
        const contactType = req.query.type; 
        const contacts = await contactsService.getAllContacts(req.user, contactType);
        
        // 200 OK
        res.status(200).json(contacts);
    } catch (error) {
        mapServiceErrorToHttpStatus(error, res, next);
    }
};

// @desc    GET Single Contact
// @route   GET /api/contacts/:id
export const getContact = async (req, res, next) => { 
    try {
        const contact = await contactsService.getContactById(req.params.id, req.user);
        
        // 200 OK
        res.status(200).json(contact);
    } catch (error) {
        // Handles "Contact not found or access denied." -> maps to 404
        mapServiceErrorToHttpStatus(error, res, next);
    }
};

// @desc    UPDATE a Contact
// @route   PUT /api/contacts/:id
export const updateContact = async (req, res, next) => { 
    try {
        const result = await contactsService.updateContact(req.params.id, req.body, req.user);
        
        // Handle different service responses (Admin direct update vs Employee pending request)
        if (result.pendingAction) {
            // 202 Accepted (Request submitted for approval)
            res.status(202).json({ 
                message: result.message,
                pendingAction: result.pendingAction
            });
        } else {
            // 200 OK (Direct update complete)
            res.status(200).json({
                message: `Contact updated successfully.`,
                contact: result // 'result' is the updatedContact
            });
        }
    } catch (error) {
        // Handles 404 (not found) or 403 (permission denied)
        mapServiceErrorToHttpStatus(error, res, next);
    }
};

// @desc    DELETE a Contact
// @route   DELETE /api/contacts/:id
export const deleteContact = async (req, res, next) => { 
    try {
        const result = await contactsService.deleteContact(req.params.id, req.user);

        // Handle different service responses (Admin direct delete vs Employee pending request)
        if (result.pendingAction) {
            // 202 Accepted (Request submitted for approval)
            res.status(202).json(result); 
        } else {
            // 200 OK (Direct deletion complete)
            res.status(200).json(result); 
        }
    } catch (error) {
        // Handles 404 (not found) or 403 (permission denied)
        mapServiceErrorToHttpStatus(error, res, next);
    }
};
