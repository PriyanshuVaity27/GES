// server/src/routes/inventory.routes.js
import express from 'express'; // <-- CHANGED
import { protect } from '../middlewares/auth.middleware.js'; // <-- CHANGED (and added .js)
import { 
    createInventory, 
    getInventory, 
    getInventoryItem, 
    updateInventory, 
    deleteInventory 
} from '../controllers/inventory.controller.js'; // <-- CHANGED (and added .js)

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

export default router; // <-- CHANGED