// server/src/controllers/auth.controller.js
import User from '../models/User.model.js'; // <-- CHANGED (and added .js)
import generateToken from '../utils/generateToken.js'; // <-- CHANGED (and added .js)
// Note: We're assuming generateToken.js uses 'export default'
// If it uses 'export const generateToken', use: import { generateToken } from ...

import { errorHandler } from '../middlewares/error.middleware.js'; // <-- CHANGED (and added .js)




export const loginUser = async (req, res, next) => {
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
                boss_id: user.boss_id 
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


export const getUserProfile = async (req, res) => {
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
