// server/src/services/land.service.js

const Land = require('../models/Land.model');
const pendingActionService = require('./pendingAction.service'); // <-- REQUIRED for final RBAC integration

// --- Helper: RBAC Filter Generator ---
/**
 * Generates the MongoDB filter based on the user's role (Employee visibility rule).
 */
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

// C: CREATE Land (Handles both form data and file paths)
const createLand = async (landData, filePaths, user) => {
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;

    const newLand = await Land.create({
        ...landData,
        file_uploads: filePaths, // Paths come from the upload middleware
        createdBy: user._id,
        ownerBossId: ownerBossId
    });
    return newLand;
};

// R: READ All Land (Filters by RBAC)
const getAllLand = async (user) => {
    const filter = generateRbacFilter(user);
    return await Land.find(filter).sort({ createdAt: -1 });
};

// R: READ Single Land
const getLandById = async (landId, user) => {
    const rbacFilter = generateRbacFilter(user);
    const land = await Land.findOne({ _id: landId, ...rbacFilter });
    
    if (!land) {
        throw new Error('Land parcel not found or access denied.');
    }
    return land;
};

// U: UPDATE Land (Integrated Logic)
const updateLand = async (landId, updateData, user) => {
    const land = await Land.findById(landId);

    if (!land) throw new Error('Land parcel not found.');

    if (user.role === 'admin') {
        // Admin updates directly
        return Land.findByIdAndUpdate(landId, updateData, { new: true, runValidators: true });
    } else {
        // Employee logic: Only submit request on their own record
        if (land.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit update requests for their own records.');
        }
        
        // --- FINAL INTEGRATION: Create Pending Action ---
        const action = await pendingActionService.createPendingAction('Land', landId, 'UPDATE', updateData, user);
        return { message: 'Update request submitted for Admin approval.', pendingAction: action };
    }
};

// D: DELETE Land (Integrated Logic)
const deleteLand = async (landId, user) => {
    const land = await Land.findById(landId);

    if (!land) throw new Error('Land parcel not found.');

    if (user.role === 'admin') {
        // Admin deletes directly
        await Land.deleteOne({ _id: landId });
        return { message: 'Land parcel deleted successfully.' };
    } else {
        // Employee logic: Only submit request on their own record
        if (land.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit deletion requests for their own records.');
        }
        
        // --- FINAL INTEGRATION: Create Pending Action ---
        const action = await pendingActionService.createPendingAction('Land', landId, 'DELETE', null, user);
        return { message: 'Deletion request submitted for Admin approval.', pendingAction: action };
    }
};

module.exports = { 
    createLand, 
    getAllLand, 
    getLandById, 
    updateLand, 
    deleteLand 
};