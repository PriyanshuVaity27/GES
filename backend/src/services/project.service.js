// server/src/services/project.service.js

const { Project } = require('../models/Project.model');
const pendingActionService = require('./pendingAction.service'); // <-- REQUIRED for final RBAC logic

// --- Helper Functions ---

/**
 * Generates the MongoDB filter based on the user's role (Employee visibility rule).
 * Admin sees all; Employee sees their own records or their boss's records.
 */
const generateRbacFilter = (user) => {
    if (user.role === 'admin') return {};
    return {
        $or: [
            { createdBy: user._id },
            { ownerBossId: user.boss_id }
        ]
    };
};

// --- CRUD Operations ---

// C: CREATE Project (Handles all 4 types based on input data)
const createProject = async (projectData, user) => {
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;

    // UPDATED: Use the new unique discriminator names
    const validTypes = ['ProjectCorporateOffice', 'ProjectCoworking', 'ProjectWarehouse', 'ProjectMall'];
    if (!projectData.project_type || !validTypes.includes(projectData.project_type)) {
        throw new Error(`Invalid or missing project_type. Must be one of: ${validTypes.join(', ')}.`);
    }

    const newProject = await Project.create({
        ...projectData,
        createdBy: user._id,
        ownerBossId: ownerBossId
    });
    return newProject;
};

// R: READ All Projects (Filters by RBAC and optional type)
const getAllProjects = async (user, projectType) => {
    const rbacFilter = generateRbacFilter(user);
    const filter = { ...rbacFilter };
    if (projectType) {
        filter.project_type = projectType; // Filter by discriminator
    }
    return await Project.find(filter).sort({ createdAt: -1 });
};

// R: READ Single Project (Ensures user has visibility)
const getProjectById = async (projectId, user) => {
    const rbacFilter = generateRbacFilter(user);
    const project = await Project.findOne({ _id: projectId, ...rbacFilter });
    
    if (!project) {
        throw new Error('Project not found or access denied.');
    }
    return project;
};

// U: UPDATE Project (Integrated Logic)
const updateProject = async (projectId, updateData, user) => {
    const project = await Project.findById(projectId);

    if (!project) throw new Error('Project not found.');

    if (user.role === 'admin') {
        // Admin updates directly
        return Project.findByIdAndUpdate(projectId, updateData, { new: true, runValidators: true });
    } else {
        // Employee logic: Must be their own record
        if (project.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit update requests for their own records.');
        }
        
        // --- FINAL INTEGRATION: Create Pending Action ---
        // The entity type 'Project' remains the root model name for PendingAction
        const action = await pendingActionService.createPendingAction('Project', projectId, 'UPDATE', updateData, user);
        return { message: 'Update request submitted for Admin approval.', pendingAction: action };
    }
};

// D: DELETE Project (Integrated Logic)
const deleteProject = async (projectId, user) => {
    const project = await Project.findById(projectId);

    if (!project) throw new Error('Project not found.');

    if (user.role === 'admin') {
        // Admin deletes directly
        await Project.deleteOne({ _id: projectId });
        return { message: 'Project deleted successfully.' };
    } else {
        // Employee logic: Must be their own record
        if (project.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit deletion requests for their own records.');
        }
        
        // --- FINAL INTEGRATION: Create Pending Action ---
        // The entity type 'Project' remains the root model name for PendingAction
        const action = await pendingActionService.createPendingAction('Project', projectId, 'DELETE', null, user);
        return { message: 'Deletion request submitted for Admin approval.', pendingAction: action };
    }
};


module.exports = {
    createProject,
    getAllProjects,
    getProjectById,
    updateProject,
    deleteProject
};