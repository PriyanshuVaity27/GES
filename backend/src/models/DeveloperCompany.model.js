// server/src/models/DeveloperCompany.model.js
const mongoose = require('mongoose');

// --- Base Schema for all Developer Company Types (3.1 - 3.4) ---
const baseDevCompanySchema = new mongoose.Schema({
    // Common Attributes
    name: { type: String, required: true, trim: true, unique: true },
    grade: { type: String },
    common_contact: { type: String },
    email_id: { type: String, unique: true, sparse: true, lowercase: true },
    website_link: { type: String },
    linkedin: { type: String },
    head_office_city: { type: String },
    presence_city: { type: String },
    
    // Key Discriminator Field (Using unique names)
    company_type: { 
        type: String, 
        required: true,
        enum: ['DeveloperCorporate', 'DeveloperCoworking', 'DeveloperWarehouse', 'DeveloperMall']
    },

    // RBAC & Workflow Fields
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ownerBossId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isPending: { type: Boolean, default: false },

}, { 
    timestamps: true,
    discriminatorKey: 'company_type' 
});

const DeveloperCompany = mongoose.models.DeveloperCompany || mongoose.model('DeveloperCompany', baseDevCompanySchema);

// --- Discriminators with Unique Names and Specific Attributes ---

// 3.1 CORPORATE DEVELOPER (Adds specific fields)
const CorporateDeveloper = DeveloperCompany.discriminator('DevCompanyCorporate', new mongoose.Schema({
    no_of_buildings: { type: Number, default: 0 },
    link_to_list_of_buildings: { type: String },
    link_to_list_of_contact_list: { type: String },
}), 'Corporate');

// 3.2 COWORKING DEVELOPER
const CoworkingDeveloper = DeveloperCompany.discriminator('DevCompanyCoworking', new mongoose.Schema({
    no_of_coworking_spaces: { type: Number, default: 0 },
    link_to_list_of_coworking_spaces: { type: String },
    link_to_list_of_contact_list: { type: String },
}), 'Coworking');

// 3.3 WAREHOUSE DEVELOPER
const WarehouseDeveloper = DeveloperCompany.discriminator('DevCompanyWarehouse', new mongoose.Schema({
    no_of_warehouses: { type: Number, default: 0 },
    link_to_list_of_warehouses: { type: String },
    link_to_list_of_contact_list: { type: String },
}), 'Warehouse');

// 3.4 MALL DEVELOPER
const MallDeveloper = DeveloperCompany.discriminator('DevCompanyMall', new mongoose.Schema({
    no_of_malls: { type: Number, default: 0 },
    link_to_list_of_malls: { type: String },
    link_to_list_of_contact_list: { type: String },
}), 'Mall');

module.exports = { DeveloperCompany };