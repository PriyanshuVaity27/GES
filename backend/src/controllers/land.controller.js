// server/src/controllers/land.controller.js
import * as landService from '../services/land.service.js'; // <-- CHANGED

// Helper to map multer files to the Land model structure
const mapFilesToFields = (files) => {
    const filePaths = {};
    if (files) {
        for (const field in files) {
            // Assumes multer is saving the path to the file
            filePaths[field] = files[field][0].path; 
        }
    }
    return filePaths;
};

// @desc    CREATE a Land Parcel (Includes file uploads)
// @route   POST /api/land
export const createLand = async (req, res, next) => { // <-- Added 'export'
    try {
        // req.files is populated by the multer middleware
        const filePaths = mapFilesToFields(req.files);
        const newLand = await landService.createLand(req.body, filePaths, req.user);
        res.status(201).json({ message: `Land parcel ${newLand.land_parcel_name} created.`, land: newLand });
    } catch (error) {
        next(error);
    }
};

// @desc    GET All Land (Filtered by RBAC)
// @route   GET /api/land
export const getLand = async (req, res, next) => { // <-- Added 'export'
    try {
        const land = await landService.getAllLand(req.user);
        res.status(200).json(land);
    } catch (error) {
        next(error);
    }
};

// @desc    GET Single Land Parcel
// @route   GET /api/land/:id
export const getLandItem = async (req, res, next) => { // <-- Added 'export'
    try {
        const item = await landService.getLandById(req.params.id, req.user);
        res.status(200).json(item);
    } catch (error) {
        next(error);
    }
};

// @desc    UPDATE a Land Parcel
// @route   PUT /api/land/:id
export const updateLand = async (req, res, next) => { // <-- Added 'export'
    try {
        // TODO: Handle req.files for update, similar to createLand
        const filePaths = mapFilesToFields(req.files);
        const result = await landService.updateLand(req.params.id, req.body, filePaths, req.user);
        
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
                message: `Land parcel updated.`,
                land: result // 'result' is the updatedLand
            });
        }
    } catch (error) {
        if (error.message.includes('Permission denied')) {
             return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

// @desc    DELETE a Land Parcel
// @route   DELETE /api/land/:id
export const deleteLand = async (req, res, next) => { // <-- Added 'export'
    try {
        const result = await landService.deleteLand(req.params.id, req.user);
        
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

// module.exports = { ... }; // <-- REMOVED