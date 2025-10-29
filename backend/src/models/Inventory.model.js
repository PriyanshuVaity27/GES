// server/src/models/Inventory.model.js
const mongoose = require('mongoose');

// --- Base Schema for all Inventory Types (5.1 - 5.4) ---
const baseInventorySchema = new mongoose.Schema({
    // Shared Attributes
    name: { type: String, required: true, trim: true },
    grade: { type: String },
    owner_name: { type: String }, 
    status: { type: String },
    city: { type: String, required: true },
    location: { type: String },
    google_location: { type: String },
    saleable_area: { type: Number },
    carpet_area: { type: Number },
    floor: { type: String },
    terrace: { type: String },
    types: { type: String }, 
    specification: { type: String },
    rent_per_sqft: { type: Number },
    cam_per_sqft: { type: Number },
    agreement_period: { type: String },
    lockin_period: { type: String },
    no_of_cars: { type: Number },

    // Key Discriminator Field 
    inventory_type: { 
        type: String, 
        required: true,
        enum: ['InventoryCorporateBuilding', 'InventoryManagedOffice', 'InventoryWarehouse', 'InventoryRetailMall']
    },

    // RBAC & Workflow Fields
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ownerBossId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isPending: { type: Boolean, default: false },

}, { 
    timestamps: true,
    discriminatorKey: 'inventory_type' 
});

const Inventory = mongoose.models.Inventory || mongoose.model('Inventory', baseInventorySchema);

const commonOfficeInventoryFields = { height: { type: String } };
const warehouseSpecificFields = {
    flooring_size: { type: String }, side_height: { type: String }, center_height: { type: String },
    canopy: { type: Boolean, default: false }, fire_sprinkler: { type: Boolean, default: false },
};

const InventoryModels = {}; 
if (!Inventory.discriminators || !Inventory.discriminators.InventoryCorporateBuilding) {
    InventoryModels.InventoryCorporateBuilding = Inventory.discriminator('InventoryCorporateBuilding', new mongoose.Schema({ ...commonOfficeInventoryFields }));
    InventoryModels.InventoryManagedOffice = Inventory.discriminator('InventoryManagedOffice', new mongoose.Schema({ ...commonOfficeInventoryFields }));
    InventoryModels.InventoryWarehouse = Inventory.discriminator('InventoryWarehouse', new mongoose.Schema({ ...warehouseSpecificFields }));
    InventoryModels.InventoryRetailMall = Inventory.discriminator('InventoryRetailMall', new mongoose.Schema({ ...commonOfficeInventoryFields }));
}

// FIX: Export the root model AND all discriminator models for explicit access in the service layer.
module.exports = { 
    Inventory,
    ...InventoryModels
};