// server/src/routes/project.routes.js
const express = require('express');
const { protect } = require('../middlewares/auth.middleware');
const { createProject, getProjects, getProject, updateProject, deleteProject } = require('../controllers/project.controller');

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

module.exports = router;