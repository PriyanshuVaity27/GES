// server/src/routes/pendingAction.routes.js (Example)
import express from 'express';
import { protect } from '../middlewares/auth.middleware.js'; 
import { admin } from '../middlewares/role.middleware.js'; // Assuming this checks for req.user.role === 'admin'
import { getPendingActions, approveAction, rejectAction } from '../controllers/pendingActions.controller.js';

const router = express.Router();

router.route('/')
    .get(protect, getPendingActions); // Accessible by employees (their own requests) and admins (all requests)

router.route('/:id/approve')
    .post(protect, admin, approveAction); // Requires authentication and Admin role

router.route('/:id/reject')
    .post(protect, admin, rejectAction); // Requires authentication and Admin role

export default router;