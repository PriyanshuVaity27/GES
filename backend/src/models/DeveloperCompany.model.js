// server/src/models/DeveloperCompany.model.js
import mongoose from 'mongoose';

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
    
    // Key Discriminator Field
    company_type: { 
        type: String, 
        required: true,
        // --- BUG FIX: Enum values MUST match the discriminator names below ---
        enum: ['DevCompanyCorporate', 'DevCompanyCoworking', 'DevCompanyWarehouse', 'DevCompanyMall']
    },

    // RBAC & Workflow Fields
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ownerBossId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isPending: { type: Boolean, default: false },

}, { 
    timestamps: true,
    discriminatorKey: 'company_type' 
});

// --- CHANGED: Use export const and handle existing model in dev env ---
export const DeveloperCompany = mongoose.models.DeveloperCompany || mongoose.model('DeveloperCompany', baseDevCompanySchema);

// --- Discriminators with Unique Names and Specific Attributes ---
// --- FIX: Removed deprecated 3rd argument ---

// 3.1 CORPORATE DEVELOPER
export const CorporateDeveloper = DeveloperCompany.discriminator('DevCompanyCorporate', new mongoose.Schema({
    no_of_buildings: { type: Number, default: 0 },
    link_to_list_of_buildings: { type: String },
    link_to_list_of_contact_list: { type: String },
}));

// 3.2 COWORKING DEVELOPER
export const CoworkingDeveloper = DeveloperCompany.discriminator('DevCompanyCoworking', new mongoose.Schema({
    no_of_coworking_spaces: { type: Number, default: 0 },
    link_to_list_of_coworking_spaces: { type: String },
    link_to_list_of_contact_list: { type: String },
}));

// 3.3 WAREHOUSE DEVELOPER
export const WarehouseDeveloper = DeveloperCompany.discriminator('DevCompanyWarehouse', new mongoose.Schema({
    no_of_warehouses: { type: Number, default: 0 },
    link_to_list_of_warehouses: { type: String },
    link_to_list_of_contact_list: { type: String },
}));

// 3.4 MALL DEVELOPER
export const MallDeveloper = DeveloperCompany.discriminator('DevCompanyMall', new mongoose.Schema({
    no_of_malls: { type: Number, default: 0 },
    link_to_list_of_malls: { type: String },
    link_to_list_of_contact_list: { type: String },
}));

// module.exports = { DeveloperCompany }; // <-- REMOVED