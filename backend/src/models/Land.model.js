// server/src/models/Land.model.js (CLEANED - Files Removed)

import mongoose from 'mongoose';

const landSchema = new mongoose.Schema({
    land_parcel_name: { type: String, required: true, unique: true, trim: true },
    zone: { type: String },
    city: { type: String, required: true },
    location: { type: String },
    area: { type: String },
    title: { type: String },
    road_width: { type: String },
    google_location: { type: String },
    connectivity: { type: String },
    advantages: { type: String },

    // REMOVED: file_uploads field

    // RBAC & Workflow Fields
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ownerBossId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isPending: { type: Boolean, default: false },

}, { timestamps: true });

const Land = mongoose.model('Land', landSchema);
export default Land;