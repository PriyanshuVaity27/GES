// server/src/routes/auth.routes.js
import express from 'express'; // <-- CHANGED
import { loginUser, getUserProfile } from '../controllers/auth.controller.js'; // <-- CHANGED (and added .js)
import { protect } from '../middlewares/auth.middleware.js'; // <-- CHANGED (and added .js)

const router = express.Router();

router.post('/login', loginUser);
router.route('/profile').get(protect, getUserProfile); 

export default router; // <-- CHANGED