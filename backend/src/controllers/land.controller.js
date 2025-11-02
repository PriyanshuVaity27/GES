import * as landService from '../services/land.service.js';

// Helper to map multer files to the Land model structure
const mapFilesToFields = (files) => {
    const filePaths = {};
    // Ensure 'files' is an object before iterating
    if (files && typeof files === 'object') {
        for (const field in files) {
            // Assumes multer is saving the path/URL to the file
            if (files[field] && files[field][0] && files[field][0].path) {
                filePaths[field] = files[field][0].path;
            }
        }
    }
    return filePaths;
};

// @desc 	CREATE a Land Parcel (Includes file uploads)
// @route 	POST /api/land
export const createLand = async (req, res, next) => {
    try {
        // REMOVED filePaths argument
        const newLand = await landService.createLand(req.body, req.user);
        res.status(201).json({ message: `Land parcel ${newLand.land_parcel_name} created.`, land: newLand });
    } catch (error) {
        next(error);
    }
};

// @desc 	GET All Land (Filtered by RBAC)
// @route 	GET /api/land
export const getLand = async (req, res, next) => {
    try {
        const land = await landService.getAllLand(req.user);
        res.status(200).json(land);
    } catch (error) {
        next(error);
    }
};

// @desc 	GET Single Land Parcel
// @route 	GET /api/land/:id
export const getLandItem = async (req, res, next) => {
    try {
        const item = await landService.getLandById(req.params.id, req.user);
        res.status(200).json(item);
    } catch (error) {
        next(error);
    }
};
export const updateLand = async (req, res, next) => {
    try {
        // CORRECT CALL: (id, data, user)
        const result = await landService.updateLand(req.params.id, req.body, req.user);
        
        if (result.pendingAction) {
            res.status(202).json({ 
                message: result.message,
                pendingAction: result.pendingAction
            });
        } else {
            res.status(200).json({
                message: `Land parcel updated.`,
                land: result 
            });
        }
    } catch (error) {
        if (error.message.includes('Permission denied') || error.message.includes('not found')) {
             return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};
// @desc 	DELETE a Land Parcel
// @route 	DELETE /api/land/:id
export const deleteLand = async (req, res, next) => {
    try {
        const result = await landService.deleteLand(req.params.id, req.user);
        
        if (result.pendingAction) {
            res.status(202).json(result); // 202 "Accepted"
        } else {
            res.status(200).json(result); // 200 "OK"
        }
    } catch (error) {
        if (error.message.includes('Permission denied') || error.message.includes('not found')) {
             return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};