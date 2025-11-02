import mongoose from 'mongoose';

// --- Define Reusable Enums ---
const PROJECT_GRADE_ENUM = ['Grade A+', 'Grade A', 'Grade B', 'Grade C'];
const PROJECT_STATUS_ENUM = ['Active', 'Inactive', 'Under Construction'];

// =====================================================================
// --- BASE PROJECT SCHEMA ---
// =====================================================================

// 1. Check if the base 'Project' model is already compiled.
const Project = mongoose.models.Project || mongoose.model('Project', new mongoose.Schema({
    // --- Basic Information (Common & Mandatory) ---
    name: { type: String, required: true, trim: true },
    grade: {
        type: String,
        required: true,
        enum: PROJECT_GRADE_ENUM
    },
    developer_owner: { type: String, required: true, trim: true }, 
    status: {
        type: String,
        required: true,
        enum: PROJECT_STATUS_ENUM
    },

    // --- Contact Information ---
    contact_no: { type: String, required: true, trim: true },
    alternate_no: { type: String, trim: true },
    email: {
        type: String,
        required: true,
        unique: true,
        sparse: true, 
        lowercase: true,
        trim: true
    },

    // --- Location Details (Mandatory) ---
    city: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    landmarks: { type: String, trim: true },
    google_location: { type: String, trim: true },
    
    // --- Additional Information ---
    amenities: { type: String, trim: true },
    remark: { type: String },

    // --- Key Discriminator Field ---
    project_type: {
        type: String,
        required: true,
        enum: ['CorporateBuilding', 'CoworkingSpace', 'Warehouse', 'RetailMall']
    },
    
    // --- RBAC & Workflow Fields ---
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    isPending: { type: Boolean, default: false },

}, {
    timestamps: true,
    discriminatorKey: 'project_type'
}));

// =====================================================================
// --- DISCRIMINATOR SCHEMAS ---
// 2. Check for each discriminator in Mongoose's model registry before creation.
// =====================================================================

const discriminatorMap = {
    CorporateBuilding: {
        // Pricing is REQUIRED for Corporate Buildings
        rent_per_sqft: { type: Number, required: true, min: 0 },
        cam_per_sqft: { type: Number, required: true, min: 0 },
        no_of_floors: { type: Number, min: 1 },
        floor_plate_size: { type: String },
    },
    CoworkingSpace: {
        // Custom Pricing for Coworking (per desk)
        per_open_desk_cost: { type: Number, required: true, min: 0 },
        per_dedicated_desk_cost: { type: Number, required: true, min: 0 },
        setup_fees: { type: Number },
        no_of_seats: { type: Number, min: 1 },
        availability_of_seats: { type: String },
        // Pricing fields from other types are made optional/ignored here
        rent_per_sqft: { type: Number },
        cam_per_sqft: { type: Number },
    },
    Warehouse: {
        // Pricing is REQUIRED for Warehouse
        rent_per_sqft: { type: Number, required: true, min: 0 },
        cam_per_sqft: { type: Number, required: true, min: 0 },
        no_of_warehouses: { type: Number, min: 1 },
        warehouse_size: { type: String },
    },
    RetailMall: {
        // Pricing is REQUIRED for Retail Mall
        rent_per_sqft: { type: Number, required: true, min: 0 },
        cam_per_sqft: { type: Number, required: true, min: 0 },
        total_area: { type: String },
        efficiency: { type: String },
        floor_plate_area: { type: String },
    },
};

// Loop through the map and create discriminators only if they don't already exist
for (const [name, schemaDefinition] of Object.entries(discriminatorMap)) {
    // Check Mongoose's internal list for the discriminator
    if (!Project.discriminators || !Project.discriminators[name]) {
        // We must check if the model exists in the global registry as well, 
        // using the full model name 'Project.Name'
        if (!mongoose.models[name]) {
             Project.discriminator(name, new mongoose.Schema(schemaDefinition));
        }
    }
}

export { Project };
