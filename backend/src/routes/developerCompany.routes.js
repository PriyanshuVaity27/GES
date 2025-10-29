// server/src/routes/developerCompany.routes.js
const express = require('express');
const { protect } = require('../middlewares/auth.middleware');
const { createDeveloperCompany, getDeveloperCompanies, getDeveloperCompany, updateDeveloperCompany, deleteDeveloperCompany } = require('../controllers/developerCompany.controller');

const router = express.Router();

router.route('/')
    .get(protect, getDeveloperCompanies)
    .post(protect, createDeveloperCompany);

router.route('/:id')
    .get(protect, getDeveloperCompany)
    .put(protect, updateDeveloperCompany)
    .delete(protect, deleteDeveloperCompany);

module.exports = router;