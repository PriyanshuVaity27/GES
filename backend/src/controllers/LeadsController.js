// server/src/controllers/leads.controller.js
const leadsService = require('../services/leads.service');

// @desc    CREATE a Lead
// @route   POST /api/leads
const createLead = async (req, res) => {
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

// @desc    GET All Leads (Filtered by RBAC)
// @route   GET /api/leads
const getLeads = async (req, res) => {
    try {
        const leads = await leadsService.getAllLeads(req.user, req.query);
        res.status(200).json(leads);
    } catch (error) {
        res.status(500).json({ message: 'Failed to retrieve leads.' });
    }
};

// @desc    UPDATE a Lead (Only Admin allows direct update for now)
// @route   PUT /api/leads/:id
const updateLead = async (req, res) => {
    try {
        const updatedLead = await leadsService.updateLead(req.params.id, req.body, req.user);
        res.status(200).json({
            message: `Lead ${updatedLead.inquiry_no} updated.`,
            lead: updatedLead
        });
    } catch (error) {
        if (error.message.includes('Permission denied') || error.message.includes('Admin approval')) {
             return res.status(403).json({ message: error.message });
        }
        res.status(404).json({ message: error.message });
    }
};

module.exports = { createLead, getLeads, updateLead };