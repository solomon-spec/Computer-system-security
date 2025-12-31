const Transaction = require('../models/Transaction');
const User = require('../models/User');
const { logAction } = require('./auditController');

const sendPayment = async (req, res) => {
    const { receiverId, amount } = req.body;
    const senderId = req.user._id;

    if (receiverId === senderId.toString()) {
        return res.status(400).json({ message: "Cannot send money to yourself." });
    }

    try {
        const sender = await User.findById(senderId);
        const receiver = await User.findById(receiverId);

        if (!receiver) {
            return res.status(404).json({ message: 'Receiver not found' });
        }

        if (sender.balance < amount) {
            await logAction(sender, 'PAYMENT_FAILED', { amount, reason: 'Insufficient Funds' }, req.ip, 'Failure');
            return res.status(400).json({ message: 'Insufficient funds' });
        }

        // RuBAC: Check threshold
        const pendingThreshold = 10000;
        const status = amount > pendingThreshold ? 'Pending' : 'Completed';

        const transaction = await Transaction.create({
            sender: senderId,
            receiver: receiverId,
            amount,
            status,
            type: 'Transfer'
        });

        if (status === 'Completed') {
            sender.balance -= Number(amount);
            receiver.balance += Number(amount);
            await sender.save();
            await receiver.save();
        } else {
            // We might want to deduct balance tentatively or lock funds, but for simplicity we assume funds are checked again on approval or deducted now.
            // Let's deduct now to prevent double spending, and refund if rejected.
            sender.balance -= Number(amount);
            await sender.save();
        }

        await logAction(sender, 'PAYMENT_INITIATED', { transactionId: transaction._id, amount, status }, req.ip);

        res.status(201).json(transaction);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getHistory = async (req, res) => {
    try {
        const transactions = await Transaction.find({
            $or: [
                { sender: req.user._id },
                { receiver: req.user._id },
                { sharedWith: req.user._id }
            ]
        }).populate('sender', 'username').populate('receiver', 'username').sort({ createdAt: -1 });
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching history' });
    }
};

const shareTransaction = async (req, res) => {
    const { id } = req.params;
    const { userId } = req.body; // User to share with

    try {
        const transaction = await Transaction.findById(id);

        // DAC: Only owner (sender) can share? Or receiver too? Let's say sender or receiver.
        if (transaction.sender.toString() !== req.user._id.toString() && transaction.receiver.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to share this transaction' });
        }

        if (!transaction.sharedWith.includes(userId)) {
            transaction.sharedWith.push(userId);
            await transaction.save();
            await logAction(req.user, 'TRANSACTION_SHARED', { transactionId: id, sharedWith: userId }, req.ip);
        }

        res.json({ message: 'Transaction shared successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getPendingTransactions = async (req, res) => {
    // Only Bank Staff
    try {
        const transactions = await Transaction.find({ status: 'Pending' })
            .populate('sender', 'username')
            .populate('receiver', 'username');
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching pending transactions' });
    }
};

const processTransaction = async (req, res) => {
    // Bank Staff approves/rejects
    const { id } = req.params;
    const { status, note } = req.body; // Approved or Rejected

    // RuBAC: Time-based Access (9 AM - 5 PM)
    const currentHour = new Date().getHours();
    if (currentHour < 9 || currentHour >= 17) {
        // Allow Admins to override? Strict for Bank Staff.
        if (req.user.role !== 'Admin') {
            return res.status(403).json({ message: 'Approvals are only allowed between 9 AM and 5 PM.' });
        }
    }

    // ABAC: Department-based Access (Finance Only) - Assumes department field exists and populated
    // Admin override included or strict? Let's say Admin or Finance Staff.
    if (req.user.role !== 'Admin' && req.user.department !== 'Finance') {
        return res.status(403).json({ message: 'Only Finance department can approve transactions.' });
    }

    try {
        const transaction = await Transaction.findById(id);
        if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
        if (transaction.status !== 'Pending') return res.status(400).json({ message: 'Transaction already processed' });

        transaction.status = status;
        transaction.reviewedBy = req.user._id;
        transaction.reviewNote = note;

        if (status === 'Approved') {
            const receiver = await User.findById(transaction.receiver);
            receiver.balance += transaction.amount;
            await receiver.save();
        } else if (status === 'Rejected') {
            // Refund sender
            const sender = await User.findById(transaction.sender);
            sender.balance += transaction.amount;
            await sender.save();
        }

        await transaction.save();
        await logAction(req.user, 'TRANSACTION_REVIEW', { transactionId: id, status }, req.ip);

        res.json(transaction);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { sendPayment, getHistory, getPendingTransactions, processTransaction, shareTransaction };
