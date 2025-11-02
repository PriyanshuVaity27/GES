import * as projectService from '../services/project.service.js';

// @desc      CREATE a Project (Assuming multiple Project Types managed by Service)
// @route     POST /api/projects
export const createProject = async (req, res, next) => {
    try {
        // The service layer handles validation and selecting the correct Mongoose discriminator.
        const newProject = await projectService.createProject(req.body, req.user);
        
        // Assuming the service returns the project and its type
        const projectType = newProject.project_type || 'General';

        res.status(201).json({
            message: `Project (${projectType}) created successfully.`,
            project: newProject
        });
    } catch (error) {
        next(error);
    }
};

// @desc      GET All Projects (Filtered by RBAC & optional ?type=)
// @route     GET /api/projects
export const getProjects = async (req, res, next) => {
    try {
        const projectType = req.query.type; // e.g., ?type=Residential
        const projects = await projectService.getAllProjects(req.user, projectType);
        res.status(200).json(projects);
    } catch (error) {
        next(error);
    }
};

// @desc      GET Single Project
// @route     GET /api/projects/:id
export const getProject = async (req, res, next) => {
    try {
        const project = await projectService.getProjectById(req.params.id, req.user);
        res.status(200).json(project);
    } catch (error) {
        next(error);
    }
};

// @desc      UPDATE a Project
// @route     PUT /api/projects/:id
export const updateProject = async (req, res, next) => {
    try {
        const result = await projectService.updateProject(req.params.id, req.body, req.user);
        
        // Differentiate response based on workflow status (isPending field)
        if (result.isPending) {
            // Employee submitted an update request (202 Accepted)
            res.status(202).json({
                message: `Update requested for Project ID: ${req.params.id}. Awaiting approval.`,
                isPending: result.isPending
            });
        } else {
            // Admin updated directly (200 OK)
            res.status(200).json({
                message: `Project updated successfully.`,
                project: result
            });
        }
    } catch (error) {
        if (error.message.includes('Permission denied')) {
            return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};

// @desc      DELETE a Project
// @route     DELETE /api/projects/:id
export const deleteProject = async (req, res, next) => {
    try {
        const result = await projectService.deleteProject(req.params.id, req.user);

        // Differentiate response based on workflow status (isPending field)
        if (result.isPending) {
            // Employee submitted a deletion request (202 Accepted)
            res.status(202).json({
                message: `Deletion request submitted for Project ID: ${req.params.id}. Awaiting approval.`,
                isPending: result.isPending
            });
        } else {
            // Admin deleted directly (200 OK)
            res.status(200).json(result);
        }
    } catch (error) {
        if (error.message.includes('Permission denied')) {
            return res.status(403).json({ message: error.message });
        }
        next(error);
    }
};
