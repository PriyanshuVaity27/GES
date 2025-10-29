// server/src/routes/land.routes.js
const express = require('express');
const { protect } = require('../middlewares/auth.middleware');
// NOTE: You must create and implement this multer configuration file
const { landUpload } = require('../middlewares/upload.middleware'); 
const { createLand, getLand, getLandItem, updateLand, deleteLand } = require('../controllers/land.controller');

const router = express.Router();

router.route('/')
    .get(protect, getLand)
    // Use the multer middleware (landUpload) before the controller
    .post(protect, landUpload, createLand); 

router.route('/:id')
    .get(protect, getLandItem)
    // Note: Update also needs upload middleware if files are changing
    .put(protect, landUpload, updateLand) 
    .delete(protect, deleteLand);

module.exports = router;