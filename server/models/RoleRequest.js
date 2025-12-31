const mongoose = require('mongoose');

const roleRequestSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    requestedRole: {
        type: String,
        enum: ['Admin', 'Bank Staff', 'Auditor'],
        required: true
    },
    reason: { type: String, required: true },
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending'
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('RoleRequest', roleRequestSchema);
