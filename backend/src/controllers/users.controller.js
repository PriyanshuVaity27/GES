// server/src/controllers/users.controller.js
import User from '../models/User.model.js';
import mongoose from 'mongoose';

// @desc    Create a new user (by Admin)
// @route   POST /api/users
// @access  Private/Admin
export const createUser = async (req, res, next) => {
    const { username, password, role } = req.body; // Expecting role ('admin' or 'employee')

    if (!username || !password || !role) {
       res.status(400);
       throw new Error('Please provide username, password, and role');
    }

    try {
        const userExists = await User.findOne({ username });
        if (userExists) {
            res.status(400);
            throw new Error('Username already exists');
        }

        // Admin creating the user. If creating an employee, link to this admin.
        // req.user is the logged-in admin from the 'protect' middleware
        const bossId = (role === 'employee') ? req.user._id : null;

        const user = await User.create({
            username,
            password, // Hashing happens in the pre-save hook
            role,
            boss_id: bossId,
            // Status defaults to 'Active' based on schema
        });

        if (user) {
            // Don't send back the password, even though it's hashed
            res.status(201).json({
                _id: user._id,
                username: user.username,
                role: user.role,
                status: user.status,
                boss_id: user.boss_id,
                createdAt: user.createdAt,
            });
        } else {
            res.status(400);
            throw new Error('Invalid user data');
        }
    } catch (error) {
        next(error); // Pass errors to the errorHandler middleware
    }
};

// @desc    Get all users (Admin only)
// @route   GET /api/users
// @access  Private/Admin
export const getUsers = async (req, res, next) => {
    try {
        // Exclude passwords from the result
        const users = await User.find({}).select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        next(error);
    }
};

// @desc    Get user by ID (Admin only)
// @route   GET /api/users/:id
// @access  Private/Admin
export const getUserById = async (req, res, next) => {
    try {
         if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            res.status(400);
            throw new Error('Invalid user ID format');
        }
        const user = await User.findById(req.params.id).select('-password');
        if (user) {
            res.json(user);
        } else {
            res.status(404);
            throw new Error('User not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Update user profile (by Admin)
// @route   PUT /api/users/:id
// @access  Private/Admin
export const updateUser = async (req, res, next) => {
    const { username, role, status, password } = req.body; // Allow updating these fields

    try {
         if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            res.status(400);
            throw new Error('Invalid user ID format');
        }
        const user = await User.findById(req.params.id);

        if (!user) {
            res.status(404);
            throw new Error('User not found');
        }

        // Check if username is being changed and if it already exists
        if (username && username !== user.username) {
            const userExists = await User.findOne({ username });
            if (userExists) {
                res.status(400);
                throw new Error('Username already taken');
            }
            user.username = username;
        }

        user.role = role || user.role;
        user.status = status || user.status;

        // Handle password update - Mongoose pre-save hook will hash it
        if (password) {
            if (password.length < 8) {
                res.status(400);
                throw new Error('Password must be at least 8 characters');
            }
            user.password = password;
        }

        // Ensure boss_id is updated correctly based on role
         user.boss_id = (user.role === 'employee') ? (user.boss_id || req.user._id) : null;


        const updatedUser = await user.save();

        res.json({
            _id: updatedUser._id,
            username: updatedUser.username,
            role: updatedUser.role,
            status: updatedUser.status,
            boss_id: updatedUser.boss_id,
            createdAt: updatedUser.createdAt,
            updatedAt: updatedUser.updatedAt,
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Delete user (by Admin)
// @route   DELETE /api/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            res.status(400);
            throw new Error('Invalid user ID format');
        }
        const user = await User.findById(req.params.id);

        if (!user) {
            res.status(404);
            throw new Error('User not found');
        }

        // Optional: Prevent admin from deleting themselves?
        // if (user._id.equals(req.user._id)) {
        //     res.status(400);
        //     throw new Error('Admin cannot delete themselves');
        // }

        await User.deleteOne({ _id: req.params.id }); // Use deleteOne

        res.json({ message: 'User removed successfully' });

    } catch (error) {
        next(error);
    }
};