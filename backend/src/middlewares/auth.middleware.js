// server/src/middlewares/auth.middleware.js
const jwt = require('jsonwebtoken');
const User = require('../models/User.model');

const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];

            // Decode token and verify
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Find user in DB (excluding password)
            req.user = await User.findById(decoded.id).select('-password');
            
            // Ensure req.user has the current role from the token
            if (req.user) {
                req.user.role = decoded.role;
                next();
            } else {
                res.status(401).json({ message: 'Not authorized, user not found' });
            }

        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized, token failed or expired' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

module.exports = { protect };