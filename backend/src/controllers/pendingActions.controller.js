// server/src/controllers/pendingAction.controller.js
// FIX: Convert to ES Module imports
import * as pendingActionService from '../services/pendingAction.service.js';
// ASSUMPTION: 'admin' middleware is imported and exported as a named export
import { admin } from '../middlewares/role.middleware.js'; 

// @desc    GET All PENDING Actions (Filtered by RBAC)
// @route   GET /api/pending-actions
// @access  Private
export const getPendingActions = async (req, res, next) => {
    try {
        const actions = await pendingActionService.getAllPendingActions(req.user);
        res.status(200).json(actions);
    } catch (error) {
        next(error);
    }
};

// @desc    ADMIN: Approve a pending action and execute the change
// @route   POST /api/pending-actions/:id/approve
// @access  Private/Admin
export const approveAction = async (req, res, next) => {
    try {
        const updatedAction = await pendingActionService.updatePendingActionStatus(
            req.params.id, 
            'APPROVED', 
            req.user
        );
        res.status(200).json({ 
            message: `Action ${updatedAction.action_type} for ${updatedAction.related_to} approved and executed.`,
            action: updatedAction
        });
    } catch (error) {
        next(error);
    }
};

// @desc    ADMIN: Reject a pending action
// @route   POST /api/pending-actions/:id/reject
// @access  Private/Admin
export const rejectAction = async (req, res, next) => {
    try {
        const updatedAction = await pendingActionService.updatePendingActionStatus(
            req.params.id, 
            'REJECTED', 
            req.user
        );
        res.status(200).json({ 
            message: `Action ${updatedAction.action_type} for ${updatedAction.related_to} rejected.`,
            action: updatedAction
        });
    } catch (error) {
        next(error);
    }
};

// FIX: Export controllers as named exports for ES Modules
// Note: The 'admin' middleware should be applied in the router, not exported here.
// module.exports = { getPendingActions, approveAction, rejectAction }; <-- REMOVED