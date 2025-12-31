const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { logAction } = require('./auditController');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret_key_change_me', { expiresIn: '1d' });
};

const register = async (req, res) => {
    const { username, email, password } = req.body;

    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            username,
            email,
            password: hashedPassword,
        });

        await logAction(user, 'REGISTER', { email }, req.ip);

        res.status(201).json({
            _id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            balance: user.balance,
            token: generateToken(user._id),
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });

        if (user && (await bcrypt.compare(password, user.password))) {
            if (user.accountStatus === 'Locked') {
                await logAction(user, 'LOGIN_FAILED', { reason: 'Account Locked' }, req.ip, 'Failure');
                return res.status(401).json({ message: 'Account is locked' });
            }

            await logAction(user, 'LOGIN', { method: 'Password' }, req.ip);

            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                balance: user.balance,
                token: generateToken(user._id),
            });
        } else {
            await logAction(null, 'LOGIN_FAILED', { email }, req.ip, 'Failure');
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { register, login };
