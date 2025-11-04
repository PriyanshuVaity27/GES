// server/src/models/DeveloperCompany.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

// --- Define Reusable Enums ---
const DEVELOPER_GRADE_ENUM = ['Grade A', 'Grade B', 'Grade C','Grade D'];
// Finalized list of Discriminator keys (CRITICAL: Using unique names)
const DEVELOPER_TYPES = ['DeveloperCorporate', 'DeveloperCoworking', 'DeveloperWarehouse', 'DeveloperMall'];

// --- BASE DEVELOPER COMPANY SCHEMA ---
const baseDeveloperCompanySchema = new Schema({
    // --- Basic Information ---
    name: { type: String, required: true, trim: true }, 
    grade: { type: String, required: true, enum: DEVELOPER_GRADE_ENUM },
    common_contact: { type: String, required: true, trim: true }, 
    email_id: { type: String, required: true, unique: true, sparse: true, lowercase: true, trim: true },

    // --- Online Presence ---
    website_link: { type: String, required: true, trim: true }, 
    linkedin_link: { type: String, trim: true },

    // --- Location Details ---
    head_office_city: { type: String, required: true, trim: true }, 
    presence_cities: { type: [String], default: [] }, 
    link_to_contact_list: { type: String, trim: true },

    // --- Discriminator Field ---
    developer_type: {
        type: String,
        required: true,
        enum: DEVELOPER_TYPES, // <-- Uses Unique Names
    },
    
    // --- RBAC & Workflow Fields ---
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    owner_boss_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    is_pending: { type: Boolean, default: false },

}, {
    timestamps: true,
    discriminatorKey: 'developer_type', 
    collection: 'developer_companies' 
});

export const DeveloperCompany = mongoose.models.DeveloperCompany || mongoose.model('DeveloperCompany', baseDeveloperCompanySchema);

// =====================================================================
// --- Discriminator Schemas: Enforcing Unique Tags ---
// =====================================================================

// 1. Corporate Developer
DeveloperCompany.discriminator('DeveloperCorporate', new Schema({
    no_of_buildings: { type: Number, required: true, min: 0 },
    link_to_building_list: { type: String, trim: true },
}));

// 2. Coworking Spaces Developer
DeveloperCompany.discriminator('DeveloperCoworking', new Schema({
    no_of_coworking_spaces: { type: Number, required: true, min: 0 },
    link_to_coworking_list: { type: String, trim: true },
}));

// 3. Warehouse Developer
DeveloperCompany.discriminator('DeveloperWarehouse', new Schema({
    no_of_warehouses: { type: Number, required: true, min: 0 },
    link_to_warehouse_list: { type: String, trim: true },
}));

// 4. Mall Developer
DeveloperCompany.discriminator('DeveloperMall', new Schema({
    no_of_malls: { type: Number, required: true, min: 0 },
    link_to_mall_list: { type: String, trim: true },
}));