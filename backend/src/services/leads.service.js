// server/src/services/leads.service.js
const Lead = require('../models/Lead.model');
const pendingActionService = require('./pendingAction.service'); // <-- NEW IMPORT for final RBAC

// --- Helper Functions ---

const generateNextInquiryNo = async () => {
    // A simple sequential counter based on the number of documents
    const count = await Lead.countDocuments();
    return `INQ-${(count + 1).toString().padStart(5, '0')}`;
};

const generateRbacFilter = (user) => {
    if (user.role === 'admin') {
        return {}; // Admin sees all
    }
    // Employee sees their own leads OR their boss's leads
    return {
        $or: [
            { createdBy: user._id },
            { ownerBossId: user.boss_id }
        ]
    };
};

// --- CRUD Operations ---

// C: CREATE Lead
const createLead = async (leadData, user) => {
    const inquiry_no = await generateNextInquiryNo();
    const ownerBossId = user.role === 'admin' ? user._id : user.boss_id;
    
    // Ensure lead_managed_by is set to the current user if not provided
    const managedBy = leadData.lead_managed_by || user._id;

    const newLead = await Lead.create({
        ...leadData,
        inquiry_no,
        lead_managed_by: managedBy,
        createdBy: user._id,
        ownerBossId: ownerBossId
    });
    return newLead;
};

// R: READ Leads (Handles RBAC visibility)
const getAllLeads = async (user, queryFilters = {}) => {
    const rbacFilter = generateRbacFilter(user);
    const filter = { ...rbacFilter, ...queryFilters };
    
    const leads = await Lead.find(filter).sort({ inquiry_date: -1, createdAt: -1 });
    return leads;
};

// R: READ Single Lead (Ensures user has visibility)
const getLeadById = async (leadId, user) => {
    const rbacFilter = generateRbacFilter(user);
    const lead = await Lead.findOne({ _id: leadId, ...rbacFilter });
    
    if (!lead) {
        throw new Error('Lead not found or access denied.');
    }
    return lead;
};


// U: UPDATE Lead (Integrated Logic)
const updateLead = async (leadId, updateData, user) => {
    const lead = await Lead.findById(leadId);

    if (!lead) throw new Error('Lead not found.');

    if (user.role === 'admin') {
        // Admin updates directly
        return Lead.findByIdAndUpdate(leadId, updateData, { new: true, runValidators: true });
    } else {
        // Employee logic: Only submit request on their own record
        if (lead.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit update requests for their own records.');
        }
        
        // --- FINAL INTEGRATION: Create Pending Action ---
        const action = await pendingActionService.createPendingAction('Lead', leadId, 'UPDATE', updateData, user);
        return { message: 'Update request submitted for Admin approval.', pendingAction: action };
    }
};

// D: DELETE Lead (New Function - Integrated Logic)
const deleteLead = async (leadId, user) => {
    const lead = await Lead.findById(leadId);

    if (!lead) throw new Error('Lead not found.');

    if (user.role === 'admin') {
        // Admin deletes directly
        await Lead.deleteOne({ _id: leadId });
        return { message: 'Lead deleted successfully.' };
    } else {
        // Employee logic: Only submit request on their own record
        if (lead.createdBy.toString() !== user._id.toString()) {
            throw new Error('Permission denied. Employees can only submit deletion requests for their own records.');
        }
        
        // --- FINAL INTEGRATION: Create Pending Action ---
        const action = await pendingActionService.createPendingAction('Lead', leadId, 'DELETE', null, user);
        return { message: 'Deletion request submitted for Admin approval.', pendingAction: action };
    }
};


module.exports = { 
    createLead, 
    getAllLeads, 
    getLeadById, // Added export for single read
    updateLead,
    deleteLead // Added delete method
};