// const express = require('express');
// const { protect } = require('../middlewares/auth.middleware');
// const { createLead, getLeads, updateLead } = require('../controllers/leads.controller');

// const router = express.Router();

// router.route('/')
//     .get(protect, getLeads)
//     .post(protect, createLead);

// router.route('/:id')
//     .put(protect, updateLead); // Update by Admin or for PendingAction submission

// module.exports = router;

// server/src/routes/leads.routes.js
import express from 'express';
import { protect } from '../middlewares/auth.middleware.js'; // <-- Note the .js extension
import {
  createLead,
  getLeads,
  updateLead,
  deleteLead,   // <-- ADDED
  getLeadById   // <-- ADDED (for your Edit page)
} from '../controllers/leads.controller.js'; // <-- Note the .js extension

const router = express.Router();

router.route('/')
    .get(protect, getLeads)
    .post(protect, createLead);

router.route('/:id')
    .get(protect, getLeadById) // <-- ADDED (For EditLeadPage to fetch data)
    .put(protect, updateLead)
    .delete(protect, deleteLead); // <-- ADDED (For your delete button)

export default router; // Use default export for routers