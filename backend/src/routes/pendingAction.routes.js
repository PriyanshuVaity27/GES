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
   // GET /api/projects (Read All)
    .get(protect, getProjects)
    // POST /api/projects (Create New)
    .post(protect, createProject);

router.route('/:id')
    // GET /api/projects/:id (Read Single)
    .get(protect, getProject)
    // PUT /api/projects/:id (Update)
    .put(protect, updateProject)
  // DELETE /api/projects/:id (Delete)
    .delete(protect, deleteProject);

export default router; // <-- CHANGED