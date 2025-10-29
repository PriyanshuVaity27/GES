// server/src/models/Contact.model.js
const mongoose = require('mongoose');

// --- Base Schema for all 5 Contact Types (2.1 - 2.5) ---
const baseContactSchema = new mongoose.Schema({
    // Entity Attributes
    first_name: { type: String, required: true, trim: true },
    last_name: { type: String, required: true, trim: true },
    designation: { type: String },
    department: { type: String },
    contact_no: { type: String, required: true },
    alternate_no: { type: String },
    email: { 
        type: String, 
        unique: true, 
        sparse: true, // Allows null email while enforcing uniqueness
        lowercase: true,
        trim: true
    },
    linkedin: { type: String },
    company_name: { type: String },
    industry: { type: String },
    city: { type: String, required: true },
    location: { type: String },
    
    // Key Discriminator Field
    contact_type: { 
        type: String, 
        required: true,
        enum: ['Client', 'Developer', 'IndividualOwner', 'Broker', 'Other'] // The 5 Types
    },
    
    // RBAC & Workflow Fields
    createdBy: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    ownerBossId: { // Admin/Boss ID for Employee visibility
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    isPending: { type: Boolean, default: false }, // For pending actions

}, { 
    timestamps: true,
    discriminatorKey: 'contact_type' 
});

// The Base Model (The single 'contacts' Collection)
const Contact = mongoose.model('Contact', baseContactSchema);

// --- Discriminators (Tags) ---
// Since attributes are identical, these schemas are empty. They only serve 
// to register the types with Mongoose for query filtering.
Contact.discriminator('Client', new mongoose.Schema({})); 
Contact.discriminator('Developer', new mongoose.Schema({}));
Contact.discriminator('IndividualOwner', new mongoose.Schema({}));
Contact.discriminator('Broker', new mongoose.Schema({}));
Contact.discriminator('Other', new mongoose.Schema({}));

module.exports = { Contact };