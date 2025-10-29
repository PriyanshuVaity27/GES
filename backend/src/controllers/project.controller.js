// server/src/controllers/project.controller.js
import * as projectService from '../services/project.service.js'; // <-- CHANGED

// @desc    CREATE a Project (All 4 Types)
// @route   POST /api/projects
export const createProject = async (req, res, next) => { // <-- Added 'export'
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
export const getProjects = async (req, res, next) => { // <-- Added 'export'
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
export const getProject = async (req, res, next) => { // <-- Added 'export'
    try {
        const project = await projectService.getProjectById(req.params.id, req.user);
        res.status(200).json(project);
    } catch (error) {
        next(error);
    }
};

// @desc    UPDATE a Project
// @route   PUT /api/projects/:id
export const updateProject = async (req, res, next) => { // <-- Added 'export'
    try {
        // Service returns the action object (Employee) or the updated project (Admin)
        const result = await projectService.updateProject(req.params.id, req.body, req.user);
        
        // --- IMPROVEMENT: Handle different service responses ---
        if (result.pendingAction) {
            // Employee submitted a request
            res.status(202).json({ // 202 "Accepted"
                message: result.message,
                pendingAction: result.pendingAction
            });
        } else {
            // Admin updated directly
            res.status(200).json({
                message: 'Project updated.',
                project: result // 'result' is the updatedProject
            });
        }
    } catch (error) {
        if (error.message.includes('Permission denied') || error.message.includes('Admin approval')) {
            return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

// @desc    DELETE a Project
// @route   DELETE /api/projects/:id
export const deleteProject = async (req, res, next) => { // <-- Added 'export'
    try {
        const result = await projectService.deleteProject(req.params.id, req.user);
        
        // --- IMPROVEMENT: Handle different service responses ---
        if (result.pendingAction) {
            res.status(202).json(result); // 202 "Accepted"
        } else {
            res.status(200).json(result); // 200 "OK"
        }
    } catch (error) {
        if (error.message.includes('Permission denied') || error.message.includes('Admin approval')) {
            return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

// module.exports = { createProject, getProjects, getProject, updateProject, deleteProject }; // <-- REMOVED