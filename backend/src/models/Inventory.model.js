import mongoose from 'mongoose';

// --- Define Reusable Enums ---
const INVENTORY_GRADE_ENUM = ['Grade A+', 'Grade A', 'Grade B', 'Grade C'];
const INVENTORY_STATUS_ENUM = ['Available', 'Occupied', 'Under Maintenance'];
const INVENTORY_TYPES = ['CorporateBuilding', 'ManagedOffice', 'Warehouse', 'RetailMall'];

// =====================================================================
// --- BASE INVENTORY SCHEMA ---
// 1. Check if the base 'Inventory' model is already compiled.
// =====================================================================

const baseInventorySchema = new mongoose.Schema({
    // --- Basic Information ---
    name: { type: String, required: true, trim: true },
    grade: { type: String, required: true, enum: INVENTORY_GRADE_ENUM },
    developer_owner: { type: String, required: true, trim: true }, 
    status: { type: String, required: true, enum: INVENTORY_STATUS_ENUM },

    // --- Contact Information ---
    contact_no: { type: String, required: true, trim: true },
    alternate_contact_no: { type: String, trim: true },
    email_id: { type: String, required: true, unique: true, sparse: true, lowercase: true, trim: true },

    // --- Location Details ---
    city: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    google_location: { type: String, trim: true },

    // --- Agreement Details (Base optional, will be required on discriminators where needed) ---
    agreement_period_months: { type: Number, min: 1 },
    lock_in_period_months: { type: Number, min: 0 },
    no_of_car_parks: { type: Number, min: 0 },

    // --- Discriminator Field ---
    inventory_type: {
        type: String,
        required: true,
        enum: INVENTORY_TYPES
    },
    
    // --- RBAC & Workflow Fields ---
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isPending: { type: Boolean, default: false },

}, {
    timestamps: true,
    discriminatorKey: 'inventory_type'
});

export const Inventory = mongoose.models.Inventory || mongoose.model('Inventory', baseInventorySchema);


// =====================================================================
// --- DISCRIMINATOR SCHEMAS ---
// 2. Define schemas and create discriminators only if they don't exist.
// =====================================================================

const discriminatorMap = {
    CorporateBuilding: {
        saleable_area_sqft: { type: Number, required: true, min: 0 },
        carpet_area_sqft: { type: Number, required: true, min: 0 },
        floor: { type: String, required: true, trim: true },
        height: { type: String, trim: true },
        terrace: { type: Boolean, default: false },
        type: { type: String, required: true, trim: true },
        specification: { type: String, required: true, trim: true },
        rent_per_sqft: { type: Number, required: true, min: 0 },
        cam_per_sqft: { type: Number, required: true, min: 0 },
    },
    ManagedOffice: {
        no_of_available_seats: { type: Number, required: true, min: 0 },
        floor: { type: String, required: true, trim: true },
        terrace: { type: Boolean, default: false },
        type: { type: String, required: true, trim: true },
        specification: { type: String, required: true, trim: true },
        cost_per_seat: { type: Number, required: true, min: 0 },
        setup_fees: { type: Number, min: 0 },
    },
    Warehouse: {
        saleable_area_sqft: { type: Number, required: true, min: 0 },
        carpet_area_sqft: { type: Number, required: true, min: 0 },
        floor: { type: String, required: true, trim: true },
        type_of_flooring: { type: String, trim: true },
        side_height: { type: String, trim: true },
        centre_height: { type: String, trim: true },
        canopy: { type: Boolean, default: false },
        fire_sprinklers: { type: Boolean, default: false },
        terrace: { type: Boolean, default: false },
        type: { type: String, required: true, trim: true },
        specification: { type: String, required: true, trim: true },
        rent_per_sqft: { type: Number, required: true, min: 0 },
        cam_per_sqft: { type: Number, required: true, min: 0 },
    },
    RetailMall: {
        saleable_area_sqft: { type: Number, required: true, min: 0 },
        carpet_area_sqft: { type: Number, required: true, min: 0 },
        floor: { type: String, required: true, trim: true },
        height: { type: String, trim: true },
        frontage: { type: String, trim: true },
        terrace: { type: Boolean, default: false },
        type: { type: String, required: true, trim: true },
        specification: { type: String, required: true, trim: true },
        rent_per_sqft: { type: Number, required: true, min: 0 },
        cam_per_sqft: { type: Number, required: true, min: 0 },
    },
};

// Loop through the map and create discriminators only if they don't already exist
for (const [name, schemaDefinition] of Object.entries(discriminatorMap)) {
    // Check Mongoose's internal list for the discriminator by name
    if (!Inventory.discriminators || !Inventory.discriminators[name]) {
        // Also check Mongoose's global registry by full model name
        if (!mongoose.models[name]) {
             Inventory.discriminator(name, new mongoose.Schema(schemaDefinition));
        }
    }
}
