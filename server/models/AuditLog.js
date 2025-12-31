const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    action: { type: String, required: true },
    details: { type: mongoose.Schema.Types.Mixed },
    ipAddress: { type: String },
    role: { type: String },
    status: { type: String, enum: ['Success', 'Failure'] },
    hash: { type: String }, // SHA-256 of the record
    previousHash: { type: String }, // For chain integrity
    classification: {
        type: String,
        enum: ['Public', 'Internal', 'Confidential'],
        default: 'Public'
    }
}, { timestamps: true });

module.exports = mongoose.model('AuditLog', auditLogSchema);
