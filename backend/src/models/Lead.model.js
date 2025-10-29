// // server/src/models/Lead.model.js
// const mongoose = require('mongoose');

// const leadSchema = new mongoose.Schema({
//     // Entity Attributes
//     inquiry_no: { type: String, unique: true, required: true }, // Should be generated sequentially
//     inquiry_date: { type: Date, default: Date.now },
//     client_company: { type: String, required: true },
//     contact_person: { type: String, required: true },
//     contact_no: { type: String, required: true },
//     email: { type: String, lowercase: true, sparse: true },
//     designation: { type: String },
//     department: { type: String },
//     types_of_spaces: { type: String },
//     space_requirement: { type: String },
//     transaction_type: { type: String, enum: ['Sale', 'Lease', 'Both'] },
//     budget: { type: Number },
//     city: { type: String, required: true },
//     location_preference: { type: String },
//     first_contact_date: { type: Date },
//     last_contact_date: { type: Date },
//     action_date: { type: Date },
//     status: { type: String, default: 'New Lead' },
//     next_action_plan: { type: String },
//     options_shared: { type: String },
//     remark: { type: String },

//     // CRM/RBAC Fields
//     lead_managed_by: { // The person responsible for the lead (must be a User)
//         type: mongoose.Schema.Types.ObjectId,
//         ref: 'User',
//         required: true,
//     },
//     createdBy: { // Who entered the lead (for initial RBAC filtering)
//         type: mongoose.Schema.Types.ObjectId,
//         ref: 'User',
//         required: true,
//     },
//     ownerBossId: { // Admin/Boss ID for Employee visibility
//         type: mongoose.Schema.Types.ObjectId,
//         ref: 'User',
//         default: null,
//     },
// }, { timestamps: true });

// const Lead = mongoose.model('Lead', leadSchema);
// module.exports = Lead;
// server/src/models/Lead.model.js
import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema({
    // Entity Attributes
    inquiry_no: { type: String, unique: true, required: true },
    inquiry_date: { type: Date, default: Date.now },
    client_company: { type: String, required: true },
    contact_person: { type: String, required: true },
    contact_no: { type: String, required: true },
    email: { type: String, lowercase: true, sparse: true },
    designation: { type: String },
    department: { type: String },
    types_of_spaces: { type: String },
    space_requirement: { type: String },
    transaction_type: { type: String, enum: ['Sale', 'Lease', 'Both'] },
    budget: { type: Number },
    city: { type: String, required: true },
    location_preference: { type: String },
    first_contact_date: { type: Date },
    last_contact_date: { type: Date },
    action_date: { type: Date },
    status: { type: String, default: 'New Lead' },
    next_action_plan: { type: String },
    options_shared: { type: String },
    remark: { type: String },

    // CRM/RBAC Fields
    lead_managed_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    ownerBossId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
}, { timestamps: true });

const Lead = mongoose.model('Lead', leadSchema);
export default Lead; // Use default export for models