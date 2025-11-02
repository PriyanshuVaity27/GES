// server/src/routes/developerCompany.routes.js
import express from 'express';
import { protect } from '../middlewares/auth.middleware.js'; // Assume this middleware verifies the token and populates req.user
import { 
    createDeveloperCompany, 
    getDeveloperCompanies, 
    getDeveloperCompany, 
    updateDeveloperCompany, 
    deleteDeveloperCompany 
} from '../controllers/developerCompany.controller.js';

const router = express.Router();

// Route for POST /api/developers (CREATE) and GET /api/developers (READ ALL)
router.route('/')
    .get(protect, getDeveloperCompanies)
    .post(protect, createDeveloperCompany);

// Routes for specific resource ID (READ, UPDATE, DELETE)
router.route('/:id')
    .get(protect, getDeveloperCompany)
    .put(protect, updateDeveloperCompany)
    .delete(protect, deleteDeveloperCompany);

export default router;