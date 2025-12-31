const AuditLog = require('../models/AuditLog');
const crypto = require('crypto');

const logAction = async (user, action, details, ip, status = 'Success', classification = 'Public') => {
    try {
        const lastLog = await AuditLog.findOne().sort({ createdAt: -1 });
        const previousHash = lastLog ? lastLog.hash : '0';

        const timestamp = new Date().toISOString();
        const dataToHash = `${user ? user._id : 'system'}${action}${JSON.stringify(details)}${timestamp}${previousHash}`;
        const hash = crypto.createHash('sha256').update(dataToHash).digest('hex');

        // Auto-classify based on action if not provided? 
        // For simplicity we pass it or default. 
        // Let's make login failures 'Internal' and Admin actions 'Confidential' by default logic if we wanted, 
        // but passing it is flexible.

        const newLog = new AuditLog({
            user: user ? user._id : null,
            role: user ? user.role : 'System',
            action,
            details,
            ipAddress: ip,
            status,
            hash,
            previousHash,
            classification
        });

        await newLog.save();
    } catch (err) {
        console.error('Audit Logging Failed:', err);
    }
};

const getLogs = async (req, res) => {
    try {
        // MAC Enforcement
        const userLabel = req.user.securityLabel || 'Public';

        let allowedLabels = ['Public'];
        if (userLabel === 'Internal') allowedLabels = ['Public', 'Internal'];
        if (userLabel === 'Confidential') allowedLabels = ['Public', 'Internal', 'Confidential'];

        const logs = await AuditLog.find({ classification: { $in: allowedLabels } })
            .populate('user', 'username email role')
            .sort({ createdAt: -1 });

        res.json(logs);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching logs' });
    }
};

module.exports = { logAction, getLogs };
