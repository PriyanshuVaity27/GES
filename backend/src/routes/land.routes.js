// server/src/routes/land.routes.js (CLEANED - Files Removed)

import express from 'express'; 
import { protect } from '../middlewares/auth.middleware.js'; 
// REMOVED: landUpload import
import { 
    createLand, 
    getLand, 
    getLandItem, 
    updateLand, 
    deleteLand 
} from '../controllers/land.controller.js'; 

const router = express.Router();

router.route('/')
    .get(protect, getLand)
    // REMOVED: landUpload middleware
    .post(protect, createLand); 

router.route('/:id')
    .get(protect, getLandItem)
    // REMOVED: landUpload middleware
    .put(protect, updateLand) 
    .delete(protect, deleteLand);

export default router;