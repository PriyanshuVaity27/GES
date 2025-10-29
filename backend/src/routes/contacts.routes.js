// server/src/routes/contacts.routes.js
const express = require('express');
const { protect } = require('../middlewares/auth.middleware');
const { createContact, getContacts, getContact, updateContact, deleteContact } = require('../controllers/contacts.controller');

const router = express.Router();

router.route('/')
    .get(protect, getContacts)
    .post(protect, createContact);

router.route('/:id')
    .get(protect, getContact)
    .put(protect, updateContact)
    .delete(protect, deleteContact);

module.exports = router;