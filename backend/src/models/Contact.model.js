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
        city: { type: String, trim: true, required: true }, // Made required as per standard forms
        location: { type: String, trim: true }, 
    },
    
    // --- Discriminator Field (MANDATORY to specify type) ---
    type: {
        type: String,
        required: true,
        enum: ['Client', 'Developer', 'Individual Owner', 'Broker', 'Other'],
    },
    
    // --- RBAC & Workflow Audit Fields (Automatically Handled by Service) ---
    created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true, // Must be set by the service/middleware
    },
    owner_boss_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null, // Used for routing approval requests
    },
    is_pending: { type: Boolean, default: false }, // True if pending Admin/Boss approval
    
    // NEW: Field to track the user who last modified the document
    last_updated_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },

}, {
    timestamps: true, // Adds createdAt and updatedAt timestamps
    discriminatorKey: 'type', // The key Mongoose uses to identify the specific schema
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

// 2. Developer Contact
Contact.discriminator('Developer', new mongoose.Schema({
    developer_name: { type: String, required: true, trim: true }, 
    developer_type: { 
        type: String, 
        required: true, 
        trim: true,
        enum: ['Corporate', 'Coworking', 'Warehouse', 'Mall']
    }, 
}));

// 3. Individual Owner Contact
Contact.discriminator('Individual Owner', new mongoose.Schema({
    individual_owner_name: { type: String, required: true, trim: true }, 
    owner_type: { type: String, required: true, trim: true },            
    owner_dept_designation: { type: String, required: true, trim: true }, 
}));

// 4. Broker Contact
Contact.discriminator('Broker', new mongoose.Schema({
    broker_name: { type: String, required: true, trim: true }, 
    broker_type: { type: String, required: true, trim: true }, 
    
    // Property Specialization (Boolean fields must be set in form)
    corporate_office: { type: Boolean, required: true, default: false }, 
    retail: { type: Boolean, required: true, default: false },           
    warehouse: { type: Boolean, required: true, default: false },        
    land: { type: Boolean, required: true, default: false },             

    location_covered: { type: String, required: true, trim: true }, 
    remark: { type: String, required: true, trim: true },           
}));

// 5. Other Contact
Contact.discriminator('Other', new mongoose.Schema({
    company_or_name: { type: String, required: true, trim: true }, 
    industry: { type: String, required: true, trim: true },      
    requirements: { type: String, required: true, trim: true },    
    remark: { type: String, required: true, trim: true },            
}));
