const express = require('express');
const { sendPayment, getHistory, getPendingTransactions, processTransaction, shareTransaction } = require('../controllers/paymentController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/send', verifyToken, authorizeRoles('User', 'Admin', 'Bank Staff'), sendPayment); // All can potentially send, but usually just User
router.get('/history', verifyToken, getHistory);
router.post('/:id/share', verifyToken, shareTransaction); // DAC
router.get('/pending', verifyToken, authorizeRoles('Bank Staff', 'Admin'), getPendingTransactions);
router.put('/:id/review', verifyToken, authorizeRoles('Bank Staff', 'Admin'), processTransaction);

module.exports = router;
