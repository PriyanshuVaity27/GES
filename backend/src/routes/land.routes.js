// server/src/routes/land.routes.js
import express from 'express'; // <-- CHANGED
import { protect } from '../middlewares/auth.middleware.js'; // <-- CHANGED (and added .js)
import { landUpload } from '../middlewares/upload.middleware.js'; // <-- CHANGED (and added .js)
import { 
    createLand, 
    getLand, 
    getLandItem, 
    updateLand, 
    deleteLand 
} from '../controllers/land.controller.js'; // <-- CHANGED (and added .js)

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

export default router; // <-- CHANGED