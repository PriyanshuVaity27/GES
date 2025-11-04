// server/src/models/Inventory.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

// --- Define Reusable Enums ---
const INVENTORY_GRADE_ENUM = ['Grade A', 'Grade B', 'Grade C','Grade D'];
const INVENTORY_STATUS_ENUM = ['Available', 'Occupied', 'Under Maintenance'];
const INVENTORY_TYPES = ['InventoryCorporateBuilding', 'InventoryManagedOffice', 'InventoryWarehouse', 'InventoryRetailMall'];

// --- BASE INVENTORY SCHEMA ---
const baseInventorySchema = new Schema({
    // --- Basic Information ---
    name: { type: String, required: true, trim: true },
    grade: { type: String, required: true, enum: INVENTORY_GRADE_ENUM },
    owner_name: { type: String }, 
    status: { type: String, required: true, enum: INVENTORY_STATUS_ENUM },

    // --- Contact/Agreement Details ---
    contact_no: { type: String, trim: true },
    alt_no: { type: String, trim: true }, // Using alt_no from your spec
    email: { type: String, lowercase: true, sparse: true, trim: true },
    agreement_period: { type: String }, // Using string type from your spec
    lockin_period: { type: String },
    no_of_cars: { type: Number, min: 0 },

    // --- Location/Area Details ---
    city: { type: String, required: true, trim: true },
    location: { type: String, trim: true },
    google_location: { type: String, trim: true },
    saleable_area: { type: Number, required: true, min: 0 },
    carpet_area: { type: Number, required: true, min: 0 },
    floor: { type: String, required: true, trim: true },
    types: { type: String, trim: true }, // Generic 'types' field from spec
    specification: { type: String, trim: true },
    rent_per_sqft: { type: Number, required: true, min: 0 },
    cam_per_sqft: { type: Number, required: true, min: 0 },

    // --- Discriminator Field ---
    inventory_type: { type: String, required: true, enum: INVENTORY_TYPES },

    // --- RBAC & Workflow Fields ---
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ownerBossId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isPending: { type: Boolean, default: false },

}, { timestamps: true, discriminatorKey: 'inventory_type' });

export const Inventory = mongoose.models.Inventory || mongoose.model('Inventory', baseInventorySchema);

// --- Define Fields Shared by Office/Retail Inventory ---
const commonOfficeInventoryFields = {
    height: { type: String, trim: true }, // Exists in 5.1, 5.2, 5.4
    terrace: { type: Boolean, default: false },
};

// --- Define Warehouse Specific Fields ---
const warehouseSpecificFields = {
    flooring_size: { type: String, trim: true },
    side_height: { type: String, trim: true },
    center_height: { type: String, trim: true },
    canopy: { type: Boolean, default: false },
    fire_sprinkler: { type: Boolean, default: false },
    terrace: { type: Boolean, default: false },
};

// --- DISCRIMINATOR SCHEMAS ---
Inventory.discriminator('InventoryCorporateBuilding', new Schema({ ...commonOfficeInventoryFields }));
Inventory.discriminator('InventoryManagedOffice', new Schema({ ...commonOfficeInventoryFields }));
Inventory.discriminator('InventoryWarehouse', new Schema({ ...warehouseSpecificFields }));
Inventory.discriminator('InventoryRetailMall', new Schema({ ...commonOfficeInventoryFields }));