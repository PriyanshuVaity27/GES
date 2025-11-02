// server/src/middlewares/role.middleware.js

/**
 * Middleware to check if the user has the 'admin' role.
 * Only Admins can proceed.
 */
export const admin = (req, res, next) => {
    // Ensure req.user exists (checked by 'protect' middleware) and role is 'admin'
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        // 403 Forbidden status is appropriate for permission denial
        res.status(403).json({ message: 'Not authorized. Admin role required.' });
    }
};

/**
 * Middleware to check if the user has the 'employee' OR 'admin' role.
 * Allows employees and elevated admins access.
 */
export const employee = (req, res, next) => {
    // Check if user is authenticated and has either 'employee' or 'admin' role
    if (req.user && (req.user.role === 'employee' || req.user.role === 'admin')) {
        next();
    } else {
        res.status(403).json({ message: 'Not authorized. Employee or Admin role required.' });
    }
};

// Note: module.exports is removed as 'export const' is used for ES Modules.