import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import SuperAdmin from '../models/SuperAdmin.js';
import Admin from '../models/Admin.js';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
    console.log('POST /api/auth/login hit with body:', req.body);
    try {
        const { adminId, password } = req.body;

        if (!adminId || !password) {
            return res.status(400).json({ error: 'Admin ID and password are required' });
        }

        // 1. Check SuperAdmin first
        const superAdmin = await SuperAdmin.findOne({ adminId: String(adminId) });
        if (superAdmin) {
            const isMatch = await bcrypt.compare(password, superAdmin.password);
            if (isMatch) {
                const token = jwt.sign(
                    { id: superAdmin._id, adminId: superAdmin.adminId, name: superAdmin.name, role: 'superadmin' },
                    process.env.JWT_SECRET,
                    { expiresIn: '24h' }
                );

                res.cookie('superadmin_token', token, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === 'production',
                    sameSite: 'lax',
                    maxAge: 24 * 60 * 60 * 1000,
                });

                return res.json({
                    message: 'Login successful',
                    user: { adminId: superAdmin.adminId, name: superAdmin.name, role: 'superadmin' },
                    redirectUrl: '/super-admin/dashboard'
                });
            }
        }

        // 2. If not SuperAdmin, check Regular Admin
        const admin = await Admin.findOne({ adminId: String(adminId) });
        if (admin) {
            if (!admin.isActive) {
                return res.status(403).json({ error: 'Account is deactivated. Contact a Super Admin.' });
            }

            // Check if they changed password, otherwise use temporaryPassword
            let isMatch = false;
            // For now, since password change isn't fully implemented in the plans yet, we check temporary
            if (!admin.passwordChanged && admin.temporaryPassword) {
                isMatch = await bcrypt.compare(password, admin.temporaryPassword);
            } else if (admin.password) {
                isMatch = await bcrypt.compare(password, admin.password);
            }

            if (isMatch) {
                const token = jwt.sign(
                    { id: admin._id, adminId: admin.adminId, name: admin.name, role: 'admin', permissions: admin.permissions },
                    process.env.JWT_SECRET,
                    { expiresIn: '24h' }
                );

                res.cookie('admin_token', token, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === 'production',
                    sameSite: 'lax',
                    maxAge: 24 * 60 * 60 * 1000,
                });

                // Update lastActive
                admin.lastActive = new Date();
                await admin.save();

                return res.json({
                    message: 'Login successful',
                    user: { adminId: admin.adminId, name: admin.name, role: 'admin' },
                    redirectUrl: '/dashboard'
                });
            }
        }

        // 3. Neither matched
        return res.status(401).json({ error: 'Invalid ID or password. Try again.' });

    } catch (err) {
        console.error('Unified login error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
});

export default router;
