import * as inventoryService from '../services/inventory.service.js';

// @desc      CREATE an Inventory Unit (All 4 Types)
// @route     POST /api/inventory
export const createInventory = async (req, res, next) => {
    try {
        const newInventory = await inventoryService.createInventory(req.body, req.user);
        res.status(201).json({
            message: `Inventory Unit (${newInventory.inventory_type}) created successfully.`,
            inventory: newInventory
        });
    } catch (error) {
        next(error);
    }
};

// @desc      GET All Inventory Units (Filtered by RBAC & optional ?type=)
// @route     GET /api/inventory
export const getInventory = async (req, res, next) => {
    try {
        const inventoryType = req.query.type; 
        const inventories = await inventoryService.getAllInventory(req.user, inventoryType);
        res.status(200).json(inventories);
    } catch (error) {
        next(error);
    }
};

// @desc      GET Single Inventory Unit
// @route     GET /api/inventory/:id
export const getInventoryItem = async (req, res, next) => {
    try {
        const inventory = await inventoryService.getInventoryItemById(req.params.id, req.user);
        res.status(200).json(inventory);
    } catch (error) {
        if (error.message.includes('not found')) {
            return res.status(404).json({ message: error.message });
        }
        next(error);
    }
};

// @desc      UPDATE an Inventory Unit
// @route     PUT /api/inventory/:id
export const updateInventory = async (req, res, next) => {
    try {
        const result = await inventoryService.updateInventory(req.params.id, req.body, req.user);
        
        if (result.isPending) {
            // Employee submitted an update request (202 Accepted)
            res.status(202).json({
                message: `Update requested for Inventory ID: ${req.params.id}. Awaiting approval.`,
                isPending: result.isPending,
                pendingAction: result.pendingAction
            });
        } else {
            // Admin updated directly (200 OK)
            res.status(200).json({
                message: `Inventory Unit updated successfully.`,
                inventory: result
            });
        }
    } catch (error) {
        if (error.message.includes('Permission denied')) {
            return res.status(403).json({ message: error.message });
        }
        if (error.message.includes('not found')) {
            return res.status(404).json({ message: error.message });
        }
        next(error);
    }
};

// @desc      DELETE an Inventory Unit
// @route     DELETE /api/inventory/:id
export const deleteInventory = async (req, res, next) => {
    try {
        const result = await inventoryService.deleteInventory(req.params.id, req.user);

        if (result.isPending) {
            // Employee submitted a deletion request (202 Accepted)
            res.status(202).json({
                message: `Deletion request submitted for Inventory ID: ${req.params.id}. Awaiting approval.`,
                isPending: result.isPending,
                pendingAction: result.pendingAction
            });
        } else {
            // Admin deleted directly (200 OK)
            res.status(200).json(result);
        }
    } catch (error) {
        if (error.message.includes('Permission denied')) {
            return res.status(403).json({ message: error.message });
        }
        if (error.message.includes('not found')) {
            return res.status(404).json({ message: error.message });
        }
        next(error);
    }
};