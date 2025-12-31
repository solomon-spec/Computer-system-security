const express = require('express');
const { getUsers, updateUser, requestRole, getRoleRequests, processRoleRequest } = require('../controllers/adminController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/users', verifyToken, authorizeRoles('Admin'), getUsers);
router.put('/users/:id', verifyToken, authorizeRoles('Admin'), updateUser);

// RBAC: Role Requests
router.post('/request-role', verifyToken, requestRole); // Any auth user
router.get('/role-requests', verifyToken, authorizeRoles('Admin'), getRoleRequests);
router.put('/role-requests/:id', verifyToken, authorizeRoles('Admin'), processRoleRequest);

module.exports = router;
