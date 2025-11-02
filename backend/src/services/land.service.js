
// server/src/services/land.service.js (FIXED)

import Land from '../models/Land.model.js';
import * as pendingActionService from './pendingAction.service.js';

// --- Helper: RBAC Filter Generator (Omitted for brevity) ---
const generateRbacFilter = (user) => {
    if (user.role === 'admin') return {};
    return {
        $or: [
            { createdBy: user._id },
            { ownerBossId: user.boss_id }
        ]
    };
};

// C: CREATE Land (Omitted for brevity)
// C: CREATE Land
export const createLand = async (landData, user) => {
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;
    const newLand = await Land.create({
        ...landData,
        createdBy: user._id,
        ownerBossId: ownerBossId
    });
    return newLand;
};

// R: READ All Land
export const getAllLand = async (user) => {
    const filter = generateRbacFilter(user);
    return await Land.find(filter).sort({ createdAt: -1 });
};

// R: READ Single Land
export const getLandById = async (landId, user) => {
    const rbacFilter = generateRbacFilter(user);
    const land = await Land.findOne({ _id: landId, ...rbacFilter });
    if (!land) {
        throw new Error('Land parcel not found or access denied.');
    }
    return land;
};


// U: UPDATE Land (Fixed to robustly check user and fetch creator ID)
export const updateLand = async (landId, updateData, user) => {
    // NOTE: .select('+createdBy') might be needed if your default schema hides it. 
    // Assuming it's visible or populated for this example.
    const land = await Land.findById(landId); 
    if (!land) throw new Error('Land parcel not found.');

    delete updateData.createdBy;
    delete updateData.isPending;

    if (user.role === 'admin') {
        return Land.findByIdAndUpdate(landId, updateData, { new: true, runValidators: true });
    } else {
        if (!land.createdBy || land.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit update requests for their own records.');
        }
        const action = await pendingActionService.createPendingAction('Land', landId, 'UPDATE', updateData, user);
        return { message: 'Update request submitted for Admin approval.', pendingAction: action };
    }
};

// D: DELETE Land (Omitted for brevity)
export const deleteLand = async (landId, user) => {
    const land = await Land.findById(landId).select('+createdBy').lean(); // Use .select('+createdBy') here too
    if (!land) throw new Error('Land parcel not found.');

    if (user.role === 'admin') {
        await Land.deleteOne({ _id: landId });
        return { message: 'Land parcel deleted successfully.' };
    } else {
        if (!land.createdBy || land.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit deletion requests for their own records.');
        }
        const action = await pendingActionService.createPendingAction('Land', landId, 'DELETE', null, user);
        return { message: 'Deletion request submitted for Admin approval.', pendingAction: action };
    }
};