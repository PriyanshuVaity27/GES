import * as contactsService from '../services/contacts.service.js'; 

// --- Helper to map service errors to HTTP status codes ---
/**
 * Centralized error mapping for service-layer exceptions to HTTP responses.
 * @param {Error} error - The error object thrown by the service.
 * @param {object} res - Express response object.
 * @param {function} next - Express next middleware function.
 */
const mapServiceErrorToHttpStatus = (error, res, next) => {
    // 400: Bad Request (Mongoose validation fails, e.g., missing required field, duplicate unique field)
    if (error.name === 'ValidationError') {
        return res.status(400).json({ 
            message: 'Validation failed.',
            errors: error.errors // Pass detailed Mongoose errors back
        });
    }
    // 11000 is the MongoDB error code for duplicate key violation (e.g., unique email_id)
    if (error.code && error.code === 11000) {
        return res.status(400).json({ 
            message: 'Duplicate key error: A contact with this email or unique identifier already exists.',
            error: error.message
        });
    }

    // 404: Resource Not Found (or intentionally vague access denial)
    if (error.message.includes('not found') || error.message.includes('Invalid or missing contact type')) {
        return res.status(404).json({ message: error.message });
    }

    // 403: Forbidden/Permission Denied (Explicit permission check failure or concurrency block)
    if (error.message.includes('Permission denied') || error.message.includes('access denied') || error.message.includes('already pending')) {
        return res.status(403).json({ message: error.message });
    }
    
    // Pass other errors (e.g., database connection, unknown) to global error handler
    next(error);
};

// @desc      CREATE a Contact (All 5 Types)
// @route     POST /api/contacts
export const createContact = async (req, res, next) => { 
    try {
        const newContact = await contactsService.createContact(req.body, req.user);
        
        // 201 Created successfully
        res.status(201).json({ 
            message: `Contact (${newContact.type}) created.`, 
            contact: newContact 
        });
    } catch (error) {
        mapServiceErrorToHttpStatus(error, res, next);
    }
};

// @desc      GET All Contacts (Filtered by RBAC & optional ?type=)
// @route     GET /api/contacts
export const getContacts = async (req, res, next) => { 
    try {
        // Retrieve optional type filter from query parameters
        const contactType = req.query.type; 
        const contacts = await contactsService.getAllContacts(req.user, contactType);
        
        // 200 OK
        res.status(200).json(contacts);
    } catch (error) {
        mapServiceErrorToHttpStatus(error, res, next);
    }
};

// @desc      GET Single Contact
// @route     GET /api/contacts/:id
export const getContact = async (req, res, next) => { 
    try {
        const contact = await contactsService.getContactById(req.params.id, req.user);
        
        // 200 OK
        res.status(200).json(contact);
    } catch (error) {
        mapServiceErrorToHttpStatus(error, res, next);
    }
};

// @desc      UPDATE a Contact
// @route     PUT /api/contacts/:id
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
            // 200 OK (Admin direct update complete)
            res.status(200).json({
                message: `Contact updated successfully.`,
                contact: result 
            });
        }
    } catch (error) {
        mapServiceErrorToHttpStatus(error, res, next);
    }
};

// @desc      DELETE a Contact
// @route     DELETE /api/contacts/:id
export const deleteContact = async (req, res, next) => { 
    try {
        const result = await contactsService.deleteContact(req.params.id, req.user);

        // Handle different service responses (Admin direct delete vs Employee pending request)
        if (result.pendingAction) {
            // 202 Accepted (Request submitted for approval)
            res.status(202).json(result); 
        } else {
            // 200 OK (Admin direct deletion complete)
            res.status(200).json(result); 
        }
    } catch (error) {
        mapServiceErrorToHttpStatus(error, res, next);
    }
};