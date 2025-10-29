// server/src/controllers/land.controller.js
const landService = require('../services/land.service');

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

// @desc    CREATE a Land Parcel (Includes file uploads)
// @route   POST /api/land
const createLand = async (req, res, next) => {
    try {
        // req.files is populated by the multer middleware
        const filePaths = mapFilesToFields(req.files);
        const newLand = await landService.createLand(req.body, filePaths, req.user);
        res.status(201).json({ message: `Land parcel ${newLand.land_parcel_name} created.`, land: newLand });
    } catch (error) {
        next(error);
    }
};

// @desc    GET All Land (Filtered by RBAC)
// @route   GET /api/land
const getLand = async (req, res, next) => {
    try {
        const land = await landService.getAllLand(req.user);
        res.status(200).json(land);
    } catch (error) {
        next(error);
    }
};

// @desc    GET Single Land Parcel
// @route   GET /api/land/:id
const getLandItem = async (req, res, next) => {
    try {
        const item = await landService.getLandById(req.params.id, req.user);
        res.status(200).json(item);
    } catch (error) {
        next(error);
    }
};

// @desc    UPDATE a Land Parcel
// @route   PUT /api/land/:id
const updateLand = async (req, res, next) => {
    try {
        // Must handle new file uploads during update (complex logic omitted for brevity)
        const updatedLand = await landService.updateLand(req.params.id, req.body, req.user);
        res.status(200).json({ message: `Land parcel updated.`, land: updatedLand });
    } catch (error) {
        if (error.message.includes('Permission denied') || error.message.includes('Admin approval')) {
             return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

// @desc    DELETE a Land Parcel
// @route   DELETE /api/land/:id
const deleteLand = async (req, res, next) => {
    try {
        const result = await landService.deleteLand(req.params.id, req.user);
        res.status(200).json(result);
    } catch (error) {
        if (error.message.includes('Permission denied') || error.message.includes('Admin approval')) {
             return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

module.exports = { createLand, getLand, getLandItem, updateLand, deleteLand };