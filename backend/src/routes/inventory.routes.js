// server/src/routes/inventory.routes.js
const express = require('express');
const { protect } = require('../middlewares/auth.middleware');
const { createInventory, getInventory, getInventoryItem, updateInventory, deleteInventory } = require('../controllers/inventory.controller');

const router = express.Router();

router.route('/')
    // GET /api/inventory (Read All, filtered by RBAC & optional type)
    .get(protect, getInventory)
    // POST /api/inventory (Create New)
    .post(protect, createInventory);

router.route('/:id')
    // GET /api/inventory/:id (Read Single)
    .get(protect, getInventoryItem)
    // PUT /api/inventory/:id (Update - Employee submits pending action)
    .put(protect, updateInventory)
    // DELETE /api/inventory/:id (Delete - Employee submits pending action)
    .delete(protect, deleteInventory);

module.exports = router;