import mongoose from 'mongoose';

// --- Base Schema for all Inventory Types (5.1 - 5.4) ---
const baseInventorySchema = new mongoose.Schema({
    // Shared Attributes
    name: { type: String, required: true, trim: true },
    grade: { type: String },
    owner_name: { type: String }, 
    status: { type: String },
    city: { type: String, required: true },
    saleable_area: { type: Number },
    carpet_area: { type: Number },
    floor: { type: String },
    terrace: { type: String },
    rent_per_sqft: { type: Number },
    cam_per_sqft: { type: Number },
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

// Model Instantiation with Overwrite Check
// --- CHANGED: Use export const ---
export const Inventory = mongoose.models.Inventory || mongoose.model('Inventory', baseInventorySchema);

// --- Define Fields Shared by Office/Retail Inventory ---
const commonOfficeInventoryFields = {
    height: { type: String }, 
};

// --- Define Discriminators with Compiler Check ---
if (!Inventory.discriminators || !Inventory.discriminators.InventoryCorporateBuilding) {

    // 5.1 CORPORATE BUILDINGS INVENTORY
    // --- FIX: Removed deprecated 3rd argument ---
    Inventory.discriminator('InventoryCorporateBuilding', new mongoose.Schema({
        ...commonOfficeInventoryFields,
    }));

    // 5.2 MANAGED OFFICES INVENTORY
    // --- FIX: Removed deprecated 3rd argument ---
    Inventory.discriminator('InventoryManagedOffice', new mongoose.Schema({
        ...commonOfficeInventoryFields,
    }));

    // 5.3 WAREHOUSE INVENTORY (Most unique fields)
    // --- FIX: Removed deprecated 3rd argument ---
    Inventory.discriminator('InventoryWarehouse', new mongoose.Schema({
        flooring_size: { type: String },
        side_height: { type: String },
        center_height: { type: String },
        canopy: { type: Boolean, default: false },
        fire_sprinkler: { type: Boolean, default: false },
    }));

    // 5.4 RETAIL MALL INVENTORY
    // --- FIX: Removed deprecated 3rd argument ---
    Inventory.discriminator('InventoryRetailMall', new mongoose.Schema({
        ...commonOfficeInventoryFields,
    }));
}
