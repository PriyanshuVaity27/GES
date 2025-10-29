import { Inventory } from '../models/Inventory.model.js';
import * as pendingActionService from './pendingAction.service.js';

// --- Helper: RBAC Filter Generator ---
const generateRbacFilter = (user) => {
    if (user.role === 'admin') return {};
    return {
        $or: [
            { createdBy: user._id },
            { ownerBossId: user.boss_id }
        ]
    };
};

// --- CRUD Operations ---

// C: CREATE Inventory 
export const createInventory = async (inventoryData, user) => {
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;
    const validTypes = ['InventoryCorporateBuilding', 'InventoryManagedOffice', 'InventoryWarehouse', 'InventoryRetailMall'];
    if (!inventoryData.inventory_type || !validTypes.includes(inventoryData.inventory_type)) {
        throw new Error(`Invalid or missing inventory_type. Must be one of: ${validTypes.join(', ')}.`);
    }
    const newInventory = await Inventory.create({
        ...inventoryData,
        createdBy: user._id,
        ownerBossId: ownerBossId
    });
    return newInventory;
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

// U: UPDATE Inventory
export const updateInventory = async (inventoryId, updateData, user) => {
    const inventory = await Inventory.findById(inventoryId);
    if (!inventory) throw new Error('Inventory not found.');

    if (user.role === 'admin') {
        return Inventory.findByIdAndUpdate(inventoryId, updateData, { new: true, runValidators: true });
    } else {
        if (inventory.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit update requests for their own records.');
        }
        const action = await pendingActionService.createPendingAction('Inventory', inventoryId, 'UPDATE', updateData, user);
        return { message: 'Update request submitted for Admin approval.', pendingAction: action };
    }
};

// D: DELETE Inventory
export const deleteInventory = async (inventoryId, user) => {
    const inventory = await Inventory.findById(inventoryId);
    if (!inventory) throw new Error('Inventory not found.');

    if (user.role === 'admin') {
        await Inventory.deleteOne({ _id: inventoryId });
        return { message: 'Inventory item deleted successfully.' };
    } else {
        if (inventory.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit deletion requests for their own records.');
        }
        const action = await pendingActionService.createPendingAction('Inventory', inventoryId, 'DELETE', null, user);
        return { message: 'Deletion request submitted for Admin approval.', pendingAction: action };
    }
};