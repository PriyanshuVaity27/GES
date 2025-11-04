import * as pendingActionService from '../services/pendingAction.service.js';

// @desc    GET All PENDING Actions (Filtered by RBAC)
// @route   GET /api/pending-actions
export const getPendingActions = async (req, res, next) => {
    try {
        // Service handles role-based filtering (Admin sees all, Employee sees own)
        const actions = await pendingActionService.getAllPendingActions(req.user);
        res.status(200).json(actions);
    } catch (error) {
        next(error);
    }
};

// @desc    ADMIN: Approve a pending action and execute the change
// @route   POST /api/pending-actions/:id/approve
export const approveAction = async (req, res, next) => {
    try {
        const updatedAction = await pendingActionService.updatePendingActionStatus(
            req.params.id, 
            'APPROVED', 
            req.user // Passed to service for final role confirmation
        );
        
        // Success response
        res.status(200).json({ 
            message: `Action ${updatedAction.action_type} on ${updatedAction.related_to} approved and executed.`,
            action: updatedAction
        });
    } catch (error) {
        // Handle 403 (Permission denied) or 404 (Not found) errors from the service
        if (error.status) {
            return res.status(error.status).json({ message: error.message });
        }
        next(error);
    }
};

// @desc    ADMIN: Reject a pending action
// @route   POST /api/pending-actions/:id/reject
export const rejectAction = async (req, res, next) => {
    try {
        const updatedAction = await pendingActionService.updatePendingActionStatus(
            req.params.id, 
            'REJECTED', 
            req.user
        );
        
        // Success response
        res.status(200).json({ 
            message: `Action ${updatedAction.action_type} on ${updatedAction.related_to} rejected.`,
            action: updatedAction
        });
    } catch (error) {
        if (error.status) {
            return res.status(error.status).json({ message: error.message });
        }
        next(error);
    }
};