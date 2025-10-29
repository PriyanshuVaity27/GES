// server/src/routes/auth.routes.js
const express = require('express');
const { loginUser, getUserProfile } = require('../controllers/auth.controller');
const { protect } = require('../middlewares/auth.middleware');

const router = express.Router();

router.post('/login', loginUser);
router.route('/profile').get(protect, getUserProfile); 

module.exports = router;