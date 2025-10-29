// server/src/models/Project.model.js
const mongoose = require('mongoose');

// --- Base Schema for all Project Types (4.1 - 4.4) ---
const baseProjectSchema = new mongoose.Schema({
    // Common Attributes (Omitting full list for brevity, focusing on keys)
    project_name: { type: String, required: true, trim: true },
    grade: { type: String },
    developer_owner: { type: String }, 
    status: { type: String },
    contact_no: { type: String },
    email: { type: String, lowercase: true, sparse: true },
    city: { type: String, required: true },
    google_location: { type: String },

    // Key Discriminator Field (Using UNIQUE, consistent names in the ENUM)
    project_type: { 
        type: String, 
        required: true,
        // FIX 1: Ensure ENUM matches the DISCRIMINATOR names exactly.
        enum: ['ProjectCorporateOffice', 'ProjectCoworking', 'ProjectWarehouse', 'ProjectMall']
    },

    // RBAC & Workflow Fields
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ownerBossId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isPending: { type: Boolean, default: false },

}, { 
    timestamps: true,
    discriminatorKey: 'project_type' 
});

// Model Instantiation with Overwrite Check
const Project = mongoose.models.Project || mongoose.model('Project', baseProjectSchema);

// --- Define Common Fields for specific Project Types ---
const commonRentalFields = {
    no_of_floors: { type: Number },
    floor_plate_size: { type: String },
    rent_per_sqft: { type: Number },
    cam_per_sqft: { type: Number },
    amenities: { type: String },
    remark: { type: String },
};

// --- Define Discriminators with Compiler Check ---
// We use the simpler check to see if the first discriminator exists.
if (!Project.discriminators || !Project.discriminators.ProjectCorporateOffice) {

    // 4.1 CORPORATE OFFICE PROJECT
    Project.discriminator('ProjectCorporateOffice', new mongoose.Schema({
        ...commonRentalFields,
        corporate_building_name: { type: String, unique: true, sparse: true },
    })); // FIX 2: Removed erroneous third argument ('CorporateOffice')

    // 4.2 COWORKING PROJECT
    Project.discriminator('ProjectCoworking', new mongoose.Schema({
        coworking_space_name: { type: String, unique: true, sparse: true },
        no_of_seats: { type: Number },
        availability_of_seats: { type: Number },
        per_open_desk_cost: { type: Number },
        dedicated_desk_cost: { type: Number },
        setup_fees: { type: Number },
        amenities: { type: String },
        remark: { type: String },
    })); // FIX 2: Removed erroneous third argument ('Coworking')

    // 4.3 WAREHOUSE PROJECT
    Project.discriminator('ProjectWarehouse', new mongoose.Schema({
        ...commonRentalFields,
        warehouse_name: { type: String, unique: true, sparse: true },
    })); // FIX 2: Removed erroneous third argument ('Warehouse')

    // 4.4 MALL PROJECT
    Project.discriminator('ProjectMall', new mongoose.Schema({
        ...commonRentalFields,
        mall_name: { type: String, unique: true, sparse: true },
    })); // FIX 2: Removed erroneous third argument ('Mall')
}


module.exports = { Project };