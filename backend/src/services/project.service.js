// server/src/services/project.service.js

import { Project } from '../models/Project.model.js'; // Assuming this exports the base model
import * as pendingActionService from './pendingAction.service.js';
import mongoose from 'mongoose';

// --- Helper Functions ---

// FIX: Standard RBAC filter using camelCase keys (createdBy, ownerBossId) as commonly used by Mongoose discriminators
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

// C: CREATE Project (Using explicit instantiation for stability)
export const createProject = async (projectData, user) => {
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;
    const projectType = projectData.project_type;
    
    // FIX 1: Use the finalized list of unique discriminator names
    const validTypes = ['ProjectCorporateOffice', 'ProjectCoworking', 'ProjectWarehouse', 'ProjectRetailMall'];

    if (!projectType || !validTypes.includes(projectType)) {
        throw new Error(`Invalid or missing project_type. Must be one of: ${validTypes.join(', ')}.`);
    }

    // FIX 2: Access the specific Discriminator Model instance
    const ProjectModel = Project.discriminators[projectType] || Project;

    try {
        // Use the new operator with the specific model class for proper validation and discriminator enforcement
        const newProject = new ProjectModel({
            ...projectData,
            createdBy: user._id, 
            ownerBossId: ownerBossId, 
            isPending: user.role !== 'admin' 
        });

        await newProject.save();
        return newProject;
    } catch (error) {
        if (error.code === 11000) {
            throw new Error('Project creation failed: A record with this unique value already exists.');
        }
        throw error; 
    }
};

// R: READ All Projects
export const getAllProjects = async (user, projectType) => {
    const rbacFilter = generateRbacFilter(user);
    const filter = { ...rbacFilter };
    if (projectType) {
        filter.project_type = projectType;
    }
    return await Project.find(filter).sort({ createdAt: -1 });
};

// R: READ Single Project
export const getProjectById = async (projectId, user) => {
    const rbacFilter = generateRbacFilter(user);
    const project = await Project.findOne({ _id: projectId, ...rbacFilter });
    
    if (!project) {
        throw new Error('Project not found or access denied.');
    }
    return project;
};

// U: UPDATE Project (Integrated Logic)
export const updateProject = async (projectId, updateData, user) => {
    const project = await Project.findById(projectId);
    if (!project) throw new Error('Project not found.');

    const isCreator = project.createdBy.toString() === user._id.toString(); 

    if (user.role === 'admin') {
        return Project.findByIdAndUpdate(projectId, updateData, { new: true, runValidators: true });
    } else if (isCreator) {
        const action = await pendingActionService.createPendingAction('Project', projectId, 'UPDATE', updateData, user);
        return { message: 'Update request submitted for Admin approval.', isPending: true, pendingAction: action };
    } else {
        throw new Error('Permission denied. You can only submit updates for records you created.');
    }
};

// D: DELETE Project (Integrated Logic)
export const deleteProject = async (projectId, user) => {
    const project = await Project.findById(projectId);
    if (!project) throw new Error('Project not found.');

    const isCreator = project.createdBy.toString() === user._id.toString();

    if (user.role === 'admin') {
        const result = await Project.deleteOne({ _id: projectId });
        if (result.deletedCount === 0) throw new Error('Failed to delete Project.');
        return { message: 'Project deleted successfully.', isPending: false };
    } else if (isCreator) {
        const action = await pendingActionService.createPendingAction('Project', projectId, 'DELETE', null, user);
        return { message: 'Deletion request submitted for Admin approval.', isPending: true, pendingAction: action };
    } else {
        throw new Error('Permission denied. You can only submit deletions for records you created.');
    }
};