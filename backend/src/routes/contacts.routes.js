// server/src/routes/contacts.routes.js
import express from 'express'; 
import { protect } from '../middlewares/auth.middleware.js'; 
import { 
    createContact, 
    getContacts, 
    getContact, 
    updateContact, 
    deleteContact 
} from '../controllers/contacts.controller.js'; 

const router = express.Router();

router.route('/')
    .get(protect, getContacts)
    .post(protect, createContact);

router.route('/:id')
    .get(protect, getContact)
    .put(protect, updateContact)
    .delete(protect, deleteContact);

export default router;