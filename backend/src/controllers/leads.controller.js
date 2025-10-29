// // server/src/controllers/leads.controller.js
// const leadsService = require('../services/leads.service');

// // @desc    CREATE a Lead
// // @route   POST /api/leads
// const createLead = async (req, res) => {
//     try {
//         const newLead = await leadsService.createLead(req.body, req.user);
//         res.status(201).json({ 
//             message: `Lead ${newLead.inquiry_no} created successfully.`,
//             lead: newLead 
//         });
//     } catch (error) {
//         res.status(400).json({ message: error.message });
//     }
// };

// // @desc    GET All Leads (Filtered by RBAC)
// // @route   GET /api/leads
// const getLeads = async (req, res) => {
//     try {
//         const leads = await leadsService.getAllLeads(req.user, req.query);
//         res.status(200).json(leads);
//     } catch (error) {
//         res.status(500).json({ message: 'Failed to retrieve leads.' });
//     }
// };

// // @desc    UPDATE a Lead (Only Admin allows direct update for now)
// // @route   PUT /api/leads/:id
// const updateLead = async (req, res) => {
//     try {
//         const updatedLead = await leadsService.updateLead(req.params.id, req.body, req.user);
//         res.status(200).json({
//             message: `Lead ${updatedLead.inquiry_no} updated.`,
//             lead: updatedLead
//         });
//     } catch (error) {
//         if (error.message.includes('Permission denied') || error.message.includes('Admin approval')) {
//              return res.status(403).json({ message: error.message });
//         }
//         res.status(404).json({ message: error.message });
//     }
// };

// module.exports = { createLead, getLeads, updateLead };
// server/src/controllers/leads.controller.js
import * as leadsService from '../services/leads.service.js'; // <-- Note the .js extension

// @desc    CREATE a Lead
// @route   POST /api/leads
export const createLead = async (req, res) => {
    try {
        const newLead = await leadsService.createLead(req.body, req.user);
        res.status(201).json({
            message: `Lead ${newLead.inquiry_no} created successfully.`,
            lead: newLead
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    GET All Leads (Filtered by RBAC)
// @route   GET /api/leads
export const getLeads = async (req, res) => {
    try {
        const leads = await leadsService.getAllLeads(req.user, req.query);
        res.status(200).json(leads);
    } catch (error) {
        res.status(500).json({ message: 'Failed to retrieve leads.' });
    }
};

// @desc    GET Single Lead by ID
// @route   GET /api/leads/:id
// --- THIS IS NEW (FOR YOUR EDIT PAGE) ---
export const getLeadById = async (req, res) => {
    try {
        const lead = await leadsService.getLeadById(req.params.id, req.user);
        res.status(200).json(lead);
    } catch (error) {
        // Service throws error if not found or no access
        res.status(404).json({ message: error.message });
    }
};

// @desc    UPDATE a Lead
// @route   PUT /api/leads/:id
export const updateLead = async (req, res) => {
    try {
        const result = await leadsService.updateLead(req.params.id, req.body, req.user);
        
        // --- FIX: Handle different service responses (Admin vs Employee) ---
        if (result.pendingAction) {
            // Employee submitted a request
            res.status(202).json({ // 202 "Accepted"
                message: result.message,
                pendingAction: result.pendingAction
            });
        } else {
            // Admin updated directly
            res.status(200).json({
                message: `Lead ${result.inquiry_no} updated.`,
                lead: result
            });
        }
    } catch (error) {
        if (error.message.includes('Permission denied')) {
             return res.status(403).json({ message: error.message });
        }
        res.status(404).json({ message: error.message });
    }
};

// @desc    DELETE a Lead
// @route   DELETE /api/leads/:id
// --- THIS IS NEW (FOR YOUR DELETE BUTTON) ---
export const deleteLead = async (req, res) => {
    try {
        const result = await leadsService.deleteLead(req.params.id, req.user);

        // --- FIX: Handle different service responses (Admin vs Employee) ---
         if (result.pendingAction) {
            // Employee submitted a request
            res.status(202).json({ // 202 "Accepted"
                message: result.message,
                pendingAction: result.pendingAction
            });
        } else {
            // Admin deleted directly
            res.status(200).json({ message: result.message });
        }
    } catch (error) {
         if (error.message.includes('Permission denied')) {
             return res.status(403).json({ message: error.message });
         }
        res.status(404).json({ message: error.message });
    }
};