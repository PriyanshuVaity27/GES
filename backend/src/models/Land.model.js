// server/src/models/Land.model.js
const mongoose = require('mongoose');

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

    // Stores paths/URLs to uploaded files
    file_uploads: {
        property_card: { type: String, default: null },
        google_mapping: { type: String, default: null },
        plot_layout: { type: String, default: null },
        dp_remark: { type: String, default: null },
        survey_title: { type: String, default: null },
        iod: { type: String, default: null },
        noc: { type: String, default: null },
    },

    // RBAC & Workflow Fields
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ownerBossId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isPending: { type: Boolean, default: false },

}, { timestamps: true });

const Land = mongoose.model('Land', landSchema);
module.exports = Land;