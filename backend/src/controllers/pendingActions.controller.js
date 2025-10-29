// server/src/controllers/pendingAction.controller.js
const pendingActionService = require('../services/pendingAction.service');
const { admin } = require('../middlewares/role.middleware');

// @desc    GET All PENDING Actions (Filtered by RBAC)
// @route   GET /api/pending-actions
// @access  Private
const getPendingActions = async (req, res, next) => {
    try {
        const actions = await pendingActionService.getAllPendingActions(req.user);
        res.status(200).json(actions);
    } catch (error) {
        next(error);
    }
};

// @desc    ADMIN: Approve a pending action and execute the change
// @route   POST /api/pending-actions/:id/approve
// @access  Private/Admin
const approveAction = async (req, res, next) => {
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

// @desc    ADMIN: Reject a pending action
// @route   POST /api/pending-actions/:id/reject
// @access  Private/Admin
const rejectAction = async (req, res, next) => {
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

module.exports = { getPendingActions, approveAction, rejectAction };