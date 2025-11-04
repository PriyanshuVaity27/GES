import mongoose from 'mongoose';

// --- Base Schema: Common fields for all 5 Contact Types & Audit Fields ---
const baseContactSchema = new mongoose.Schema({
    // --- Contact Information (Required fields are noted) ---
    first_name: { type: String, required: true, trim: true }, // * Required
    last_name: { type: String, required: true, trim: true }, // * Required
    designation: { type: String, trim: true },
    department: { type: String, trim: true },
    contact_no: { type: String, required: true, trim: true }, // * Required
    alternate_no: { type: String, trim: true },
    email_id: {
        type: String,
        required: true, // * Required
        unique: true, // Ensures unique email across ALL contacts
        lowercase: true,
        trim: true,
    },
    linkedin_link: { type: String, trim: true },

    // --- Location Details (Nested object) ---
    location_details: {
        city: { type: String, trim: true, required: true }, // * Required
        location: { type: String, trim: true }, 
    },
    
    // --- Discriminator Field (MANDATORY to specify type) ---
    type: {
        type: String,
        required: true,
        enum: ['Client', 'Developer', 'Individual Owner', 'Broker', 'Other'],
    },
    
    // --- RBAC & Workflow Audit Fields ---
    created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    owner_boss_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
    is_pending: { type: Boolean, default: false }, // True if pending Admin/Boss approval
    
    last_updated_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },

}, {
    timestamps: true,
    discriminatorKey: 'type',
});

// The Base Model (The single 'contacts' Collection)
export const Contact = mongoose.model('Contact', baseContactSchema);

// =====================================================================
// --- Discriminator Schemas: Adding Type-Specific Fields ---
// =====================================================================

// 1. Client Contact
Contact.discriminator('Client', new mongoose.Schema({
    company_name: { type: String, required: true, trim: true }, 
    industry: { type: String, required: true, trim: true }, 
}));

// 2. Developer Contact (Improved with 4 unique fields)
Contact.discriminator('Developer', new mongoose.Schema({
    developer_type: { 
        type: String, 
        required: true, 
        trim: true,
        enum: ['Corporate', 'Coworking', 'Warehouse', 'Mall']
    }, 
    developer_rating: { type: String, trim: true, enum: ['A+', 'A', 'B', 'C'] }, // Added field
    projects_completed: { type: Number, default: 0, min: 0 }, // Added field
    specialty_area: { type: String, trim: true }, // Added field
}));

// 3. Individual Owner Contact (Simplified)
Contact.discriminator('Individual Owner', new mongoose.Schema({
    owner_type: { type: String, required: true, trim: true }, 
    // Uses base fields: first_name, last_name, designation, department
}));

// 4. Broker Contact (Remark made optional, broker_name removed)
Contact.discriminator('Broker', new mongoose.Schema({
    broker_type: { type: String, required: true, trim: true }, 
    
    // Property Specialization
    corporate_office: { type: Boolean, required: true, default: false }, 
    retail: { type: Boolean, required: true, default: false }, 
    warehouse: { type: Boolean, required: true, default: false }, 
    land: { type: Boolean, required: true, default: false }, 
    
    location_covered: { type: String, required: true, trim: true }, 
    remark: { type: String, trim: true }, // Now OPTIONAL
}));

// 5. Other Contact (Retaining structure, but ensures required fields are met)
Contact.discriminator('Other', new mongoose.Schema({
    company_or_name: { type: String, required: true, trim: true }, 
    industry: { type: String, required: true, trim: true }, 
    requirements: { type: String, required: true, trim: true }, 
    remark: { type: String, required: true, trim: true }, 
}));