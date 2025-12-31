const User = require('../models/User');
const { logAction } = require('./auditController');

const getUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const updateUser = async (req, res) => {
    const { id } = req.params;
    const { role, balance, accountStatus, securityLabel } = req.body;

    try {
        const user = await User.findById(id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Only update provided fields
        if (role) user.role = role;
        if (balance) user.balance = balance;
        if (accountStatus) user.accountStatus = accountStatus;
        if (securityLabel) user.securityLabel = securityLabel;
        if (req.body.department) user.department = req.body.department; // ABAC

        await user.save();
        await logAction(req.user, 'USER_UPDATE', { targetUserId: id, updates: req.body }, req.ip);

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const RoleRequest = require('../models/RoleRequest');

const requestRole = async (req, res) => {
    const { requestedRole, reason } = req.body;
    try {
        const existingRequest = await RoleRequest.findOne({ user: req.user._id, status: 'Pending' });
        if (existingRequest) return res.status(400).json({ message: 'Pending request already exists' });

        const request = await RoleRequest.create({
            user: req.user._id,
            requestedRole,
            reason
        });

        await logAction(req.user, 'ROLE_REQUEST', { requestedRole, reason }, req.ip);
        res.status(201).json(request);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const getRoleRequests = async (req, res) => {
    try {
        const requests = await RoleRequest.find({ status: 'Pending' }).populate('user', 'username email');
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const processRoleRequest = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // Approved / Rejected

    try {
        const request = await RoleRequest.findById(id);
        if (!request) return res.status(404).json({ message: 'Request not found' });

        request.status = status;
        request.reviewedBy = req.user._id;

        if (status === 'Approved') {
            const user = await User.findById(request.user);
            user.role = request.requestedRole;
            await user.save();
        }

        await request.save();
        await logAction(req.user, 'ROLE_REQUEST_REVIEW', { requestId: id, status, requestedRole: request.requestedRole }, req.ip);

        res.json(request);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getUsers, updateUser, requestRole, getRoleRequests, processRoleRequest };
