import mongoose from 'mongoose';

// --- Base Schema: Common fields for all 4 Developer Types (Corporate, Coworking, Warehouse, Mall) ---
const baseDeveloperCompanySchema = new mongoose.Schema({
    // --- Basic Information ---
    name: { type: String, required: true, trim: true }, // * Required
    grade: {
        type: String,
        required: true, // * Required
        enum: ['Grade A', 'Grade B', 'Grade C'], 
    },
    common_contact: { type: String, required: true, trim: true }, // * Required
    email_id: {
        type: String,
        required: true, // * Required
        unique: true,
        lowercase: true,
        trim: true,
    },

    // --- Online Presence ---
    website_link: { type: String, required: true, trim: true }, // * Required
    linkedin_link: { type: String, trim: true },

    // --- Location Details ---
    head_office_city: { type: String, required: true, trim: true }, // * Required
    presence_cities: { type: [String], default: [] }, // Represents the Presence Cities field

    // --- Common Developer Details Links ---
    link_to_contact_list: { type: String, trim: true }, // Common link for contact info (optional)

    // --- Discriminator Field (MANDATORY) ---
    developer_type: {
        type: String,
        required: true,
        enum: ['Corporate', 'Coworking', 'Warehouse', 'Mall'],
    },
    
    // --- RBAC & Workflow Fields ---
    created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Reference to the user who created the record
        required: true,
    },
    owner_boss_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    is_pending: { type: Boolean, default: false },

}, {
    timestamps: true,
    // The key Mongoose uses to identify which specific schema applies to the document
    discriminatorKey: 'developer_type', 
    collection: 'developer_companies' // Explicitly name the collection
});

// The Base Model (The single 'developer_companies' Collection)
export const DeveloperCompany = mongoose.model('DeveloperCompany', baseDeveloperCompanySchema);

// =====================================================================
// --- Discriminator Schemas: Adding Type-Specific Fields ---
// =====================================================================

// 1. Corporate Developer (Focus on Buildings)
DeveloperCompany.discriminator('Corporate', new mongoose.Schema({
    no_of_buildings: { type: Number, required: true, min: 0 },
    link_to_building_list: { type: String, trim: true },
}));

// 2. Coworking Spaces Developer
DeveloperCompany.discriminator('Coworking', new mongoose.Schema({
    no_of_coworking_spaces: { type: Number, required: true, min: 0 },
    link_to_coworking_list: { type: String, trim: true },
}));

// 3. Warehouse Developer
DeveloperCompany.discriminator('Warehouse', new mongoose.Schema({
    no_of_warehouses: { type: Number, required: true, min: 0 },
    link_to_warehouse_list: { type: String, trim: true },
}));

// 4. Mall Developer
DeveloperCompany.discriminator('Mall', new mongoose.Schema({
    no_of_malls: { type: Number, required: true, min: 0 },
    link_to_mall_list: { type: String, trim: true },
}));
