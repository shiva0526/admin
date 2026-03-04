import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import connectDB from './db.js';
import Admin from './models/Admin.js';
import { sendAdminCredentials } from './mailer.js';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

const run = async () => {
    try {
        await connectDB();

        // 1. Delete all existing admins
        const deleted = await Admin.deleteMany({});
        console.log(`🗑️  Deleted ${deleted.deletedCount} existing admin(s)`);

        // 2. Generate temp password (fixed for local development)
        const tempPassword = 'Admin@123';
        const hashedPassword = await bcrypt.hash(tempPassword, 10);

        // 3. Create new admin
        const newAdmin = await Admin.create({
            adminId: 'cnit18',
            name: 'shiva',
            email: '23010800@reva.edu.in',
            permissions: ['read', 'write', 'delete'],
            isActive: true,
            passwordChanged: false,
            temporaryPassword: hashedPassword,
            assignedBy: '10001',
            activityLog: [{
                action: 'Account Created',
                details: 'Admin account created by Super Admin',
                timestamp: new Date()
            }]
        });
        console.log(`✅ New admin created:`);
        console.log(`   Name: ${newAdmin.name}`);
        console.log(`   Email: ${newAdmin.email}`);
        console.log(`   Admin ID: ${newAdmin.adminId}`);
        console.log(`   Temp Password: ${tempPassword}`);

        // 4. Send email
        console.log(`📧 Sending credentials email to ${newAdmin.email}...`);
        const result = await sendAdminCredentials(
            newAdmin.email,
            newAdmin.name,
            newAdmin.adminId,
            tempPassword
        );
        console.log(`✅ Email sent! Message ID: ${result.MessageID}`);

        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err.message || err);
        process.exit(1);
    }
};

run();
