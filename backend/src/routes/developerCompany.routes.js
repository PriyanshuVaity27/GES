// server/src/routes/developerCompany.routes.js
import express from 'express';
import { protect } from '../middlewares/auth.middleware.js';
import { 
    createDeveloperCompany, 
    getDeveloperCompanies, 
    getDeveloperCompany, 
    updateDeveloperCompany, 
    deleteDeveloperCompany 
} from '../controllers/developerCompany.controller.js';

const router = express.Router();

router.route('/')
    .get(protect, getDeveloperCompanies)
    .post(protect, createDeveloperCompany);

router.route('/:id')
    .get(protect, getDeveloperCompany)
    .put(protect, updateDeveloperCompany)
    .delete(protect, deleteDeveloperCompany);

export default router;