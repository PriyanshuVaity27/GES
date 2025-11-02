import * as inventoryService from '../services/inventory.service.js';

// @desc      CREATE an Inventory Unit (All 4 Types)
// @route     POST /api/inventory
export const createInventory = async (req, res, next) => {
    try {
        // The service layer will handle selecting the correct discriminator based on inventory_type in req.body.
        const newInventory = await inventoryService.createInventory(req.body, req.user);
        res.status(201).json({
            message: `Inventory Unit (${newInventory.inventory_type}) created successfully.`,
            inventory: newInventory
        });
    } catch (error) {
        // Pass any service-layer or Mongoose validation errors to the Express error handler
        next(error);
    }
};

// @desc      GET All Inventory Units (Filtered by RBAC & optional ?type=)
// @route     GET /api/inventory
// Name is 'getInventory' to match the router import for the collection route.
export const getInventory = async (req, res, next) => {
    try {
        const inventoryType = req.query.type; // e.g., ?type=CorporateBuilding
        const inventories = await inventoryService.getAllInventories(req.user, inventoryType);
        res.status(200).json(inventories);
    } catch (error) {
        next(error);
    }
};

// @desc      GET Single Inventory Unit
// @route     GET /api/inventory/:id
// Name is 'getInventoryItem' as requested and required by the router for single-item fetching.
export const getInventoryItem = async (req, res, next) => {
    try {
        const inventory = await inventoryService.getInventoryById(req.params.id, req.user);
        res.status(200).json(inventory);
    } catch (error) {
        next(error);
    }
};

// @desc      UPDATE an Inventory Unit
// @route     PUT /api/inventory/:id
export const updateInventory = async (req, res, next) => {
    try {
        const result = await inventoryService.updateInventory(req.params.id, req.body, req.user);
        
        // Differentiate response based on workflow status (isPending field)
        if (result.isPending) {
            // Employee submitted an update request (202 Accepted)
            res.status(202).json({
                message: `Update requested for Inventory ID: ${req.params.id}. Awaiting approval.`,
                isPending: result.isPending
            });
        } else {
            // Admin updated directly (200 OK)
            res.status(200).json({
                message: `Inventory Unit updated successfully.`,
                inventory: result
            });
        }
    } catch (error) {
        // For permission errors, return 403 Forbidden
        if (error.message.includes('Permission denied')) {
            return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

// @desc      DELETE an Inventory Unit
// @route     DELETE /api/inventory/:id
export const deleteInventory = async (req, res, next) => {
    try {
        const result = await inventoryService.deleteInventory(req.params.id, req.user);

        // Differentiate response based on workflow status (isPending field)
        if (result.isPending) {
            // Employee submitted a deletion request (202 Accepted)
            res.status(202).json({
                message: `Deletion request submitted for Inventory ID: ${req.params.id}. Awaiting approval.`,
                isPending: result.isPending
            });
        } else {
            // Admin deleted directly (200 OK)
            res.status(200).json(result);
        }
    } catch (error) {
        // For permission errors, return 403 Forbidden
        if (error.message.includes('Permission denied')) {
            return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};
