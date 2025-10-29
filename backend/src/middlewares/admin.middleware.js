// server/src/middlewares/admin.middleware.js

export const adminOnly = (req, res, next) => {
    // Assumes 'protect' middleware ran first and populated req.user
    if (req.user && req.user.role === 'admin') {
        next(); // User is admin, proceed
    } else {
        res.status(403); // Forbidden
        // Use .json() for consistent API responses
        res.json({ message: 'Not authorized as an admin' });
    }
};