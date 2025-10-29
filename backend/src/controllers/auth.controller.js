// server/src/controllers/auth.controller.js
const User = require('../models/User.model');
const generateToken = require('../utils/generateToken');
const { errorHandler } = require('../middlewares/error.middleware');

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
const loginUser = async (req, res, next) => {
    const { username, password } = req.body;

    try {
        // Find user, explicitly select password to compare
        const user = await User.findOne({ username }).select('+password');
        
        // Ensure user exists AND password matches
        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                username: user.username,
                role: user.role,
                token: generateToken(user._id, user.role),
                boss_id: user.boss_id // Crucial for employee RBAC filtering
            });
        } else {
            // Check hardcoded users only (clayton, prathmesh, laviana)
            if (!['clayton.reynolds', 'prathmesh.tare', 'laviana.reynolds'].includes(username)) {
                return res.status(401).json({ message: 'Invalid username.' });
            }
            res.status(401).json({ message: 'Invalid username or password.' });
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private (Used to re-validate token/user on app load)
const getUserProfile = async (req, res) => {
    // req.user is populated by the 'protect' middleware
    const user = await User.findById(req.user._id).select('-password'); 

    if (user) {
        res.json({
            _id: user._id,
            username: user.username,
            role: user.role,
            boss_id: user.boss_id
        });
    } else {
        res.status(404).json({ message: 'User not found' });
    }
};

module.exports = { loginUser, getUserProfile };