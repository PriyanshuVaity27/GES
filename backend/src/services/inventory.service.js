// server/src/services/inventory.service.js

import { Inventory } from '../models/Inventory.model.js'; // Assuming this exports the base model
import * as pendingActionService from './pendingAction.service.js';
import mongoose from 'mongoose';

// --- Helper Functions ---
const generateRbacFilter = (user) => {
    if (user.role === 'admin') return {};
    return {
        $or: [
            { createdBy: user._id },
            { ownerBossId: user.boss_id }
        ]
    };
};

// C: CREATE Inventory 
export const createInventory = async (inventoryData, user) => {
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;
    const inventoryType = inventoryData.inventory_type; 
    
    const validTypes = ['InventoryCorporateBuilding', 'InventoryManagedOffice', 'InventoryWarehouse', 'InventoryRetailMall'];
    if (!inventoryType || !validTypes.includes(inventoryType)) {
        throw new Error(`Invalid or missing inventory_type. Must be one of: ${validTypes.join(', ')}.`);
    }

    // CRITICAL FIX: Access the specific Discriminator Model instance
    const InventoryModel = Inventory.discriminators[inventoryType] || Inventory;
    
    try {
        const newInventory = new InventoryModel({
            ...inventoryData,
            createdBy: user._id, 
            ownerBossId: ownerBossId, 
            isPending: user.role !== 'admin'
        });

        await newInventory.save();
        return newInventory;
    } catch (error) {
        if (error.code === 11000) {
            throw new Error('Inventory creation failed: A record with this unique value already exists.');
        }
        throw error;
    }
};

// R: READ All Inventory
export const getAllInventory = async (user, inventoryType) => {
    const rbacFilter = generateRbacFilter(user);
    const filter = { ...rbacFilter };
    if (inventoryType) {
        filter.inventory_type = inventoryType;
    }
    return await Inventory.find(filter).sort({ createdAt: -1 });
};

// R: READ Single Inventory Item
export const getInventoryItemById = async (inventoryId, user) => {
    const rbacFilter = generateRbacFilter(user);
    const item = await Inventory.findOne({ _id: inventoryId, ...rbacFilter });
    if (!item) {
        throw new Error('Inventory item not found or access denied.');
    }
    return item;
};

// U: UPDATE Inventory (Integrated Logic)
export const updateInventory = async (inventoryId, updateData, user) => {
    const inventory = await Inventory.findById(inventoryId);
    if (!inventory) throw new Error('Inventory not found.');

    const isCreator = inventory.createdBy.toString() === user._id.toString();

    if (user.role === 'admin') {
        return Inventory.findByIdAndUpdate(inventoryId, updateData, { new: true, runValidators: true });
    } else if (isCreator) {
        const action = await pendingActionService.createPendingAction('Inventory', inventoryId, 'UPDATE', updateData, user);
        return { message: 'Update request submitted for Admin approval.', isPending: true, pendingAction: action };
    } else {
        throw new Error('Permission denied. You can only submit updates for records you created.');
    }
};

// D: DELETE Inventory (Integrated Logic)
export const deleteInventory = async (inventoryId, user) => {
    const inventory = await Inventory.findById(inventoryId);
    if (!inventory) throw new Error('Inventory not found.');
    
    const isCreator = inventory.createdBy.toString() === user._id.toString();

    if (user.role === 'admin') {
        const result = await Inventory.deleteOne({ _id: inventoryId });
        if (result.deletedCount === 0) throw new Error('Failed to delete Inventory item.');
        return { message: 'Inventory item deleted successfully.', isPending: false };
    } else if (isCreator) {
        const action = await pendingActionService.createPendingAction('Inventory', inventoryId, 'DELETE', null, user);
        return { message: 'Deletion request submitted for Admin approval.', isPending: true, pendingAction: action };
    } else {
        throw new Error('Permission denied. You can only submit deletions for records you created.');
    }
};