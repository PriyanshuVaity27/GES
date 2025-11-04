// server/src/models/Project.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

// --- Define Reusable Enums ---
const PROJECT_GRADE_ENUM = ['Grade A', 'Grade B', 'Grade C','Grade D'];
const PROJECT_STATUS_ENUM = ['Active', 'Inactive', 'Under Construction', 'Proposal']; 
const PROJECT_TYPES = ['ProjectCorporateOffice', 'ProjectCoworking', 'ProjectWarehouse', 'ProjectRetailMall'];

// --- BASE PROJECT SCHEMA ---
const baseProjectSchema = new Schema({
    // --- Basic Information (Common & Mandatory) ---
    name: { type: String, required: true, trim: true },
    grade: { type: String, required: true, enum: PROJECT_GRADE_ENUM },
    developer_owner: { type: String, required: true, trim: true }, 
    status: { type: String, required: true, enum: PROJECT_STATUS_ENUM },

    // --- Contact/Location Information ---
    contact_no: { type: String, required: true, trim: true },
    alternate_no: { type: String, trim: true },
    email: { type: String, required: true, unique: true, sparse: true, lowercase: true, trim: true },
    city: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    google_location: { type: String, trim: true },
    
    // --- Key Discriminator Field ---
    project_type: {
        type: String,
        required: true,
        enum: PROJECT_TYPES
    },
    
    // --- RBAC & Workflow Fields ---
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ownerBossId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isPending: { type: Boolean, default: false },

}, { timestamps: true, discriminatorKey: 'project_type' });

const Project = mongoose.models.Project || mongoose.model('Project', baseProjectSchema);

// =====================================================================
// --- DISCRIMINATOR SCHEMAS ---
// =====================================================================

// Shared Pricing Fields
const PricingSchema = {
    rent_per_sqft: { type: Number, required: true, min: 0 },
    cam_per_sqft: { type: Number, required: true, min: 0 },
    amenities: { type: String, trim: true }, 
    remark: { type: String }, 
};

// 1. Corporate Discriminator
Project.discriminator('ProjectCorporateOffice', new Schema({
    ...PricingSchema, 
    corporate_building_name: { type: String, required: true, trim: true },
    no_of_floors: { type: Number, min: 1 },
    floor_plate_size: { type: String },
}));

// 2. Coworking Discriminator
Project.discriminator('ProjectCoworking', new Schema({
    coworking_space_name: { type: String, required: true, trim: true },
    per_open_desk_cost: { type: Number, required: true, min: 0 },
    per_dedicated_desk_cost: { type: Number, required: true, min: 0 },
    no_of_seats: { type: Number, min: 1 },
    availability_of_seats: { type: Number, min: 0 }, 
    setup_fees: { type: Number, min: 0 },
    amenities: { type: String, trim: true },
    remark: { type: String },
}));

// 3. Warehouse Discriminator
Project.discriminator('ProjectWarehouse', new Schema({
    ...PricingSchema, 
    warehouse_name: { type: String, required: true, trim: true },
    no_of_floors: { type: Number, min: 1 },
    floor_plate_size: { type: String },
}));

// 4. RetailMall Discriminator
Project.discriminator('ProjectRetailMall', new Schema({
    ...PricingSchema, 
    mall_name: { type: String, required: true, trim: true },
    no_of_floors: { type: Number, min: 1 },
    floor_plate_size: { type: String },
}));

export { Project };