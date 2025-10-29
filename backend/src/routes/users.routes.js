// server/src/routes/users.routes.js
import express from 'express';
import { protect } from '../middlewares/auth.middleware.js';
import { adminOnly } from '../middlewares/admin.middleware.js'; // Import admin check
import {
    createUser,
    getUsers,
    getUserById, // Good practice to have
    updateUser,
    deleteUser
} from '../controllers/users.controller.js';

const router = express.Router();

// Apply protect and adminOnly middleware to all routes in this file
router.use(protect, adminOnly);

router.route('/')
    .get(getUsers) // GET /api/users - Get all users
    .post(createUser); // POST /api/users - Create a new user

router.route('/:id')
    .get(getUserById) // GET /api/users/:id - Get single user by ID
    .put(updateUser) // PUT /api/users/:id - Update user by ID
    .delete(deleteUser); // DELETE /api/users/:id - Delete user by ID

export default router;