// server/src/routes/project.routes.js
const express = require('express');
const { protect } = require('../middlewares/auth.middleware');
const { createProject, getProjects, getProject, updateProject, deleteProject } = require('../controllers/project.controller');

const router = express.Router();

router.route('/')
    .get(protect, getProjects)
    .post(protect, createProject);

router.route('/:id')
    .get(protect, getProject)
    .put(protect, updateProject)
    .delete(protect, deleteProject);

module.exports = router;