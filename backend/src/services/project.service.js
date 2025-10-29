import { Project } from '../models/Project.model.js';
import * as pendingActionService from './pendingAction.service.js';

// --- Helper Functions ---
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

// C: CREATE Project
export const createProject = async (projectData, user) => {
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;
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

// U: UPDATE Project
export const updateProject = async (projectId, updateData, user) => {
    const project = await Project.findById(projectId);
    if (!project) throw new Error('Project not found.');

    if (user.role === 'admin') {
        return Project.findByIdAndUpdate(projectId, updateData, { new: true, runValidators: true });
    } else {
        if (project.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit update requests for their own records.');
        }
        const action = await pendingActionService.createPendingAction('Project', projectId, 'UPDATE', updateData, user);
        return { message: 'Update request submitted for Admin approval.', pendingAction: action };
    }
};

// D: DELETE Project
export const deleteProject = async (projectId, user) => {
    const project = await Project.findById(projectId);
    if (!project) throw new Error('Project not found.');

    if (user.role === 'admin') {
        await Project.deleteOne({ _id: projectId });
        return { message: 'Project deleted successfully.' };
    } else {
        if (project.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit deletion requests for their own records.');
        }
        const action = await pendingActionService.createPendingAction('Project', projectId, 'DELETE', null, user);
        return { message: 'Deletion request submitted for Admin approval.', pendingAction: action };
    }
};  