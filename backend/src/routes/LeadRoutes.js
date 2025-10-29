const express = require('express');
const { protect } = require('../middlewares/auth.middleware');
const { createLead, getLeads, updateLead } = require('../controllers/leads.controller');

const router = express.Router();

router.route('/')
    .get(protect, getLeads)
    .post(protect, createLead);

router.route('/:id')
    .put(protect, updateLead); // Update by Admin or for PendingAction submission

module.exports = router;