const express = require('express');
const { getLogs } = require('../controllers/auditController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', verifyToken, authorizeRoles('Admin', 'Auditor'), getLogs);

module.exports = router;
