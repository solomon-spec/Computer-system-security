const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');
require('dotenv').config();

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/payment_platform');
        console.log('MongoDB Connected');

        const adminExists = await User.findOne({ role: 'Admin' });
        if (adminExists) {
            console.log('Admin already exists');
            process.exit();
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        await User.create({
            username: 'admin',
            email: 'admin@securepay.com',
            password: hashedPassword,
            role: 'Admin',
            balance: 1000000,
            securityLabel: 'Confidential'
        });

        console.log('Admin created: admin@securepay.com / password123');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedAdmin();
