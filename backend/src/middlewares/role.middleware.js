// server/src/middlewares/role.middleware.js

const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Not authorized. Admin role required.' });
    }
};

// Use this for any route accessible by both Admin and Employee
const employee = (req, res, next) => {
    if (req.user && (req.user.role === 'employee' || req.user.role === 'admin')) {
        next();
    } else {
        res.status(403).json({ message: 'Not authorized. Employee or Admin role required.' });
    }
};

module.exports = { admin, employee };