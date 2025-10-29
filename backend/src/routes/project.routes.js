// server/src/routes/project.routes.js
import express from 'express'; // <-- CHANGED
import { protect } from '../middlewares/auth.middleware.js'; // <-- CHANGED (and added .js)
import { 
    createProject, 
    getProjects, 
    getProject, 
    updateProject, 
    deleteProject 
} from '../controllers/project.controller.js'; // <-- CHANGED (and added .js)

const router = express.Router();

router.route('/')
    .get(protect, getProjects)
    .post(protect, createProject);

router.route('/:id')
    .get(protect, getProject)
    .put(protect, updateProject)
    .delete(protect, deleteProject);

export default router; // <-- CHANGED