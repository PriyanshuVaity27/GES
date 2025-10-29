// server/src/controllers/inventory.controller.js
const inventoryService = require('../services/inventory.service');

// @desc    CREATE an Inventory Item (All 4 Types)
// @route   POST /api/inventory
const createInventory = async (req, res, next) => {
    try {
        const newInventory = await inventoryService.createInventory(req.body, req.user);
        res.status(201).json({ 
            message: `Inventory (${newInventory.inventory_type}) created.`, 
            inventory: newInventory 
        });
    } catch (error) {
        next(error);
    }
};

// @desc    GET All Inventory (Filtered by RBAC & optional ?type=)
// @route   GET /api/inventory
const getInventory = async (req, res, next) => {
    try {
        const inventoryType = req.query.type; 
        const inventory = await inventoryService.getAllInventory(req.user, inventoryType);
        res.status(200).json(inventory);
    } catch (error) {
        next(error);
    }
};

// @desc    GET Single Inventory Item
// @route   GET /api/inventory/:id
const getInventoryItem = async (req, res, next) => {
    try {
        const item = await inventoryService.getInventoryItemById(req.params.id, req.user);
        res.status(200).json(item);
    } catch (error) {
        next(error);
    }
};

// @desc    UPDATE an Inventory Item
// @route   PUT /api/inventory/:id
const updateInventory = async (req, res, next) => {
    try {
        const updatedInventory = await inventoryService.updateInventory(req.params.id, req.body, req.user);
        // Returns the updated item (Admin) or the pending action object (Employee)
        res.status(200).json(updatedInventory); 
    } catch (error) {
        if (error.message.includes('Permission denied') || error.message.includes('Admin approval')) {
             return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

// @desc    DELETE an Inventory Item
// @route   DELETE /api/inventory/:id
const deleteInventory = async (req, res, next) => {
    try {
        const result = await inventoryService.deleteInventory(req.params.id, req.user);
        // Returns success message (Admin) or the pending action object (Employee)
        res.status(200).json(result); 
    } catch (error) {
        if (error.message.includes('Permission denied') || error.message.includes('Admin approval')) {
             return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

module.exports = { createInventory, getInventory, getInventoryItem, updateInventory, deleteInventory };