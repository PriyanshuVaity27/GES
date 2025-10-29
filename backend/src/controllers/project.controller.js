// server/src/controllers/project.controller.js
const projectService = require('../services/project.service');

// @desc    CREATE a Project (All 4 Types)
// @route   POST /api/projects
const createProject = async (req, res, next) => {
    try {
        // The service layer handles validation against the new unique types
        const newProject = await projectService.createProject(req.body, req.user);
        res.status(201).json({ 
            message: `Project (${newProject.project_type}) created.`, 
            project: newProject 
        });
    } catch (error) {
        next(error);
    }
};

// @desc    GET All Projects (Filtered by RBAC & optional ?type=)
// @route   GET /api/projects
const getProjects = async (req, res, next) => {
    try {
        const projectType = req.query.type; 
        const projects = await projectService.getAllProjects(req.user, projectType);
        res.status(200).json(projects);
    } catch (error) {
        next(error);
    }
};

// @desc    GET Single Project
// @route   GET /api/projects/:id
const getProject = async (req, res, next) => {
    try {
        const project = await projectService.getProjectById(req.params.id, req.user);
        res.status(200).json(project);
    } catch (error) {
        next(error);
    }
};

// @desc    UPDATE a Project
// @route   PUT /api/projects/:id
const updateProject = async (req, res, next) => {
    try {
        // Service returns the action object (Employee) or the updated project (Admin)
        const updatedProject = await projectService.updateProject(req.params.id, req.body, req.user);
        res.status(200).json(updatedProject); 
    } catch (error) {
        if (error.message.includes('Permission denied') || error.message.includes('Admin approval')) {
             return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

// @desc    DELETE a Project
// @route   DELETE /api/projects/:id
const deleteProject = async (req, res, next) => {
    try {
        const result = await projectService.deleteProject(req.params.id, req.user);
        // Service returns success message or pending action object
        res.status(200).json(result); 
    } catch (error) {
        if (error.message.includes('Permission denied') || error.message.includes('Admin approval')) {
             return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

module.exports = { createProject, getProjects, getProject, updateProject, deleteProject };