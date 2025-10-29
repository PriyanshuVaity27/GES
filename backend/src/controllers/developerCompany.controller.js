// server/src/controllers/developerCompany.controller.js
import * as developerCompanyService from '../services/developerCompany.service.js';

// @desc    CREATE a Developer Company (All 4 Types)
// @route   POST /api/developers
export const createDeveloperCompany = async (req, res, next) => {
    try {
        const newCompany = await developerCompanyService.createDeveloperCompany(req.body, req.user);
        res.status(201).json({ 
            message: `Developer Company (${newCompany.company_type}) created.`, 
            company: newCompany 
        });
    } catch (error) {
        next(error);
    }
};

// @desc    GET All Developer Companies (Filtered by RBAC & optional ?type=)
// @route   GET /api/developers
export const getDeveloperCompanies = async (req, res, next) => {
    try {
        const companyType = req.query.type; 
        const companies = await developerCompanyService.getAllDeveloperCompanies(req.user, companyType);
        res.status(200).json(companies);
    } catch (error) {
        next(error);
    }
};

// @desc    GET Single Developer Company
// @route   GET /api/developers/:id
export const getDeveloperCompany = async (req, res, next) => {
    try {
        const company = await developerCompanyService.getDeveloperCompanyById(req.params.id, req.user);
        res.status(200).json(company);
    } catch (error) {
        next(error);
    }
};

// @desc    UPDATE a Developer Company
// @route   PUT /api/developers/:id
export const updateDeveloperCompany = async (req, res, next) => {
    try {
        const result = await developerCompanyService.updateDeveloperCompany(req.params.id, req.body, req.user);
        
        // --- IMPROVEMENT: Handle different service responses ---
        if (result.pendingAction) {
            // Employee submitted a request
            res.status(202).json({ // 202 "Accepted"
                message: result.message,
                pendingAction: result.pendingAction
            });
        } else {
            // Admin updated directly
            res.status(200).json({
                message: `Developer Company updated.`,
                company: result // 'result' is the updatedCompany
            });
        }
    } catch (error) {
        if (error.message.includes('Permission denied')) {
             return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

// @desc    DELETE a Developer Company
// @route   DELETE /api/developers/:id
export const deleteDeveloperCompany = async (req, res, next) => {
    try {
        const result = await developerCompanyService.deleteDeveloperCompany(req.params.id, req.user);
        
        // --- IMPROVEMENT: Handle different service responses ---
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