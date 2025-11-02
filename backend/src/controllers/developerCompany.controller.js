import * as developerCompanyService from '../services/developerCompany.service.js';
//import { CustomError } from '../utils/CustomError.js'; // Assuming a custom error class for 404/403

// @desc      CREATE a Developer Company (All 4 Types: Corporate, Coworking, Warehouse, Mall)
// @route     POST /api/developer-companies
export const createDeveloperCompany = async (req, res, next) => {
    try {
        // The service layer handles validation and database insertion.
        const newDeveloper = await developerCompanyService.createDeveloperCompany(req.body, req.user);
        res.status(201).json({
            message: `Developer Company (${newDeveloper.developer_type}) created successfully.`,
            developer: newDeveloper
        });
    } catch (error) {
        next(error); // Pass errors to the Express error handler
    }
};

// @desc      GET All Developer Companies (Filtered by RBAC & optional ?type=)
// @route     GET /api/developer-companies
export const getDeveloperCompanies = async (req, res, next) => {
    try {
        const developerType = req.query.type; // e.g., ?type=Corporate
        const developers = await developerCompanyService.getAllDeveloperCompanies(req.user, developerType);
        res.status(200).json(developers);
    } catch (error) {
        next(error);
    }
};

// @desc      GET Single Developer Company
// @route     GET /api/developer-companies/:id
export const getDeveloperCompany = async (req, res, next) => {
    try {
        const developer = await developerCompanyService.getDeveloperCompanyById(req.params.id, req.user);
        res.status(200).json(developer);
    } catch (error) {
        next(error);
    }
};

// @desc      UPDATE a Developer Company
// @route     PUT /api/developer-companies/:id
export const updateDeveloperCompany = async (req, res, next) => {
    try {
        const result = await developerCompanyService.updateDeveloperCompany(req.params.id, req.body, req.user);
        
        // Differentiate response based on user role/workflow status
        if (result.is_pending) {
            // Employee submitted an update request (202 Accepted)
            res.status(202).json({
                message: result.message,
                pendingAction: result.pending_action // Assuming the service returns this field
            });
        } else {
            // Admin updated directly (200 OK)
            res.status(200).json({
                message: `Developer Company updated successfully.`,
                developer: result
            });
        }
    } catch (error) {
        if (error.message.includes('Permission denied')) {
            // For explicit permission errors, send 403 Forbidden
            return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

// @desc      DELETE a Developer Company
// @route     DELETE /api/developer-companies/:id
export const deleteDeveloperCompany = async (req, res, next) => {
    try {
        const result = await developerCompanyService.deleteDeveloperCompany(req.params.id, req.user);

        // Differentiate response based on user role/workflow status
        if (result.is_pending) {
            // Employee submitted a deletion request (202 Accepted)
            res.status(202).json(result);
        } else {
            // Admin deleted directly (200 OK)
            res.status(200).json(result);
        }
    } catch (error) {
        if (error.message.includes('Permission denied')) {
            // For explicit permission errors, send 403 Forbidden
            return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};
