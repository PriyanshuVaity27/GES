// server/src/controllers/developerCompany.controller.js
const developerCompanyService = require('../services/developerCompany.service');

// @desc    CREATE a Developer Company (All 4 Types)
// @route   POST /api/developers
const createDeveloperCompany = async (req, res, next) => {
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

// @desc    GET All Developer Companies (Filtered by RBAC & optional ?type=)
// @route   GET /api/developers
const getDeveloperCompanies = async (req, res, next) => {
    try {
        const companyType = req.query.type; 
        const companies = await developerCompanyService.getAllDeveloperCompanies(req.user, companyType);
        res.status(200).json(companies);
    } catch (error) {
        next(error);
    }
};

// @desc    GET Single Developer Company
// @route   GET /api/developers/:id
const getDeveloperCompany = async (req, res, next) => {
    try {
        const company = await developerCompanyService.getDeveloperCompanyById(req.params.id, req.user);
        res.status(200).json(company);
    } catch (error) {
        next(error);
    }
};

// @desc    UPDATE a Developer Company
// @route   PUT /api/developers/:id
const updateDeveloperCompany = async (req, res, next) => {
    try {
        const updatedCompany = await developerCompanyService.updateDeveloperCompany(req.params.id, req.body, req.user);
        // The service returns the action object if employee, or the updated company if admin.
        res.status(200).json(updatedCompany);
    } catch (error) {
        if (error.message.includes('Permission denied') || error.message.includes('Admin approval')) {
             return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

// @desc    DELETE a Developer Company
// @route   DELETE /api/developers/:id
const deleteDeveloperCompany = async (req, res, next) => {
    try {
        const result = await developerCompanyService.deleteDeveloperCompany(req.params.id, req.user);
        // The service returns the action object if employee, or a success message if admin.
        res.status(200).json(result);
    } catch (error) {
        if (error.message.includes('Permission denied') || error.message.includes('Admin approval')) {
             return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

module.exports = { createDeveloperCompany, getDeveloperCompanies, getDeveloperCompany, updateDeveloperCompany, deleteDeveloperCompany };