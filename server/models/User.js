const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
        type: String,
        enum: ['Admin', 'Bank Staff', 'User', 'Auditor'],
        default: 'User'
    },
    balance: { type: Number, default: 1000 }, // Initial bonus for testing
    accountStatus: {
        type: String,
        enum: ['Active', 'Locked'],
        default: 'Active'
    },
    department: { type: String }, // For ABAC
    securityLabel: {
        type: String,
        enum: ['Public', 'Internal', 'Confidential'],
        default: 'Public'
    }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
