import Land from '../models/Land.model.js';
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

// C: CREATE Land
export const createLand = async (landData, filePaths, user) => {
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;
    const newLand = await Land.create({
        ...landData,
        file_uploads: filePaths,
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

// U: UPDATE Land
export const updateLand = async (landId, updateData, user) => {
    const land = await Land.findById(landId);
    if (!land) throw new Error('Land parcel not found.');

    if (user.role === 'admin') {
        return Land.findByIdAndUpdate(landId, updateData, { new: true, runValidators: true });
    } else {
        if (land.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit update requests for their own records.');
        }
        const action = await pendingActionService.createPendingAction('Land', landId, 'UPDATE', updateData, user);
        return { message: 'Update request submitted for Admin approval.', pendingAction: action };
    }
};

// D: DELETE Land
export const deleteLand = async (landId, user) => {
    const land = await Land.findById(landId);
    if (!land) throw new Error('Land parcel not found.');

    if (user.role === 'admin') {
        await Land.deleteOne({ _id: landId });
        return { message: 'Land parcel deleted successfully.' };
    } else {
        if (land.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit deletion requests for their own records.');
        }
        const action = await pendingActionService.createPendingAction('Land', landId, 'DELETE', null, user);
        return { message: 'Deletion request submitted for Admin approval.', pendingAction: action };
    }
};