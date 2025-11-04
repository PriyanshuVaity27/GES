import * as developerCompanyService from '../services/developerCompany.service.js';

// @desc      CREATE a Developer Company (All 4 Types)
// @route     POST /api/developers
export const createDeveloperCompany = async (req, res, next) => {
    try {
        const newDeveloper = await developerCompanyService.createDeveloperCompany(req.body, req.user);
        res.status(201).json({
            message: `Developer Company (${newDeveloper.developer_type}) created successfully.`,
            developer: newDeveloper
        });
    } catch (error) {
        // Handle specific service errors (400/409)
        if (error.status) {
            return res.status(error.status).json({ message: error.message });
        }
        next(error); 
    }
};

// @desc      GET All Developer Companies (Filtered by RBAC & optional ?type=)
// @route     GET /api/developers
export const getDeveloperCompanies = async (req, res, next) => {
    try {
        const developerType = req.query.type; 
        const developers = await developerCompanyService.getAllDeveloperCompanies(req.user, developerType);
        res.status(200).json(developers);
    } catch (error) {
        next(error);
    }
};

// @desc      GET Single Developer Company
// @route     GET /api/developers/:id
export const getDeveloperCompany = async (req, res, next) => {
    try {
        const developer = await developerCompanyService.getDeveloperCompanyById(req.params.id, req.user);
        res.status(200).json(developer);
    } catch (error) {
        if (error.status) {
            return res.status(error.status).json({ message: error.message });
        }
        next(error);
    }
};

// @desc      UPDATE a Developer Company
// @route     PUT /api/developers/:id
export const updateDeveloperCompany = async (req, res, next) => {
    try {
        const result = await developerCompanyService.updateDeveloperCompany(req.params.id, req.body, req.user);
        
        // Check if the service returned a Pending Action object (employee submission)
        if (result.isPending) {
             res.status(202).json({
                message: `Update request submitted for Developer ID: ${req.params.id}. Awaiting approval.`,
                isPending: result.isPending,
                pendingAction: result.pendingAction
            });
        } else {
             // Admin updated directly (returns the updated object)
             res.status(200).json({
                message: `Developer Company updated successfully.`,
                developer: result
            });
        }
    } catch (error) {
        // Handle 403 Forbidden or 400 Bad Request returned from service
        if (error.status) {
            return res.status(error.status).json({ message: error.message });
        }
        next(error);
    }
};

// @desc      DELETE a Developer Company
// @route     DELETE /api/developers/:id
export const deleteDeveloperCompany = async (req, res, next) => {
    try {
        const result = await developerCompanyService.deleteDeveloperCompany(req.params.id, req.user);

        // Check if the service returned a Pending Action object (employee submission)
        if (result.isPending) {
            res.status(202).json({
                message: `Deletion request submitted for Developer ID: ${req.params.id}. Awaiting approval.`,
                isPending: result.isPending,
                pendingAction: result.pendingAction
            });
        } else {
            // Admin deleted directly (returns success message object)
            res.status(200).json(result);
        }
    } catch (error) {
        if (error.status) {
            return res.status(error.status).json({ message: error.message });
        }
        next(error);
    }
};