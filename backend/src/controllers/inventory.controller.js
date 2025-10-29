// server/src/controllers/inventory.controller.js
import * as inventoryService from '../services/inventory.service.js'; // <-- CHANGED

// @desc    CREATE an Inventory Item (All 4 Types)
// @route   POST /api/inventory
export const createInventory = async (req, res, next) => { // <-- Added 'export'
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
export const getInventory = async (req, res, next) => { // <-- Added 'export'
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
export const getInventoryItem = async (req, res, next) => { // <-- Added 'export'
    try {
        const item = await inventoryService.getInventoryItemById(req.params.id, req.user);
        res.status(200).json(item);
    } catch (error) {
        next(error);
    }
};

// @desc    UPDATE an Inventory Item
// @route   PUT /api/inventory/:id
export const updateInventory = async (req, res, next) => { // <-- Added 'export'
    try {
        const result = await inventoryService.updateInventory(req.params.id, req.body, req.user);
        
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
                message: 'Inventory item updated.',
                inventory: result // 'result' is the updatedInventory
            });
        }
    } catch (error) {
        if (error.message.includes('Permission denied')) {
             return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

// @desc    DELETE an Inventory Item
// @route   DELETE /api/inventory/:id
export const deleteInventory = async (req, res, next) => { // <-- Added 'export'
    try {
        const result = await inventoryService.deleteInventory(req.params.id, req.user);
        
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