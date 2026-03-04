import dotenv from 'dotenv';
dotenv.config();
import connectDB from './db.js';
import SuperAdmin from './models/SuperAdmin.js';
import bcrypt from 'bcryptjs';

const run = async () => {
    await connectDB();
    const adminId = '10001';
    const password = 'SuperAdmin@123';

    const superAdmin = await SuperAdmin.findOne({ adminId });
    console.log('SuperAdmin found:', !!superAdmin);

    if (superAdmin) {
        const isMatch = await bcrypt.compare(password, superAdmin.password);
        console.log('Password match:', isMatch);
    }
    process.exit(0);
};

run();
