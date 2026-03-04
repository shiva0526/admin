import express from 'express';
import bcrypt from 'bcryptjs';
import Admin from '../models/Admin.js';
import authMiddleware from '../middleware/auth.js';
import { sendAdminCredentials } from '../mailer.js';

const router = express.Router();

// Generate admin ID like ADM-2024-001
const generateAdminId = async () => {
    const year = new Date().getFullYear();
    const count = await Admin.countDocuments();
    const num = String(count + 1).padStart(3, '0');
    return `ADM-${year}-${num}`;
};

// Generate random temporary password
const generateTempPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    const specials = '@#$%&!';
    let password = 'TmpP@ss#';
    for (let i = 0; i < 4; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    password += specials.charAt(Math.floor(Math.random() * specials.length));
    password += Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return password;
};

// GET /api/super-admin/admins — list all admins
router.get('/', authMiddleware, async (req, res) => {
    try {
        const { search } = req.query;
        let query = {};

        if (search) {
            query = {
                $or: [
                    { name: { $regex: search, $options: 'i' } },
                    { adminId: { $regex: search, $options: 'i' } },
                ],
            };
        }

        const admins = await Admin.find(query)
            .select('-temporaryPassword')
            .sort({ createdAt: -1 });

        return res.json({ admins });
    } catch (err) {
        console.error('Get admins error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/super-admin/admins — create new admin
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { name, email, adminId: customAdminId, permissions } = req.body;

        if (!name || !email) {
            return res.status(400).json({ error: 'Name and email are required' });
        }

        const adminId = customAdminId || await generateAdminId();

        // Check for duplicate
        const existing = await Admin.findOne({ $or: [{ adminId }, { email }] });
        if (existing) {
            return res.status(400).json({ error: 'An admin with this ID or email already exists' });
        }

        const tempPassword = generateTempPassword();
        const hashedPassword = await bcrypt.hash(tempPassword, 10);

        const admin = new Admin({
            adminId,
            name,
            email,
            permissions: permissions || ['read'],
            temporaryPassword: hashedPassword,
            passwordChanged: false,
            isActive: true,
            assignedBy: req.superAdmin.adminId,
            activityLog: [
                {
                    action: 'Account Created',
                    details: `Admin account created by Super Admin ${req.superAdmin.name}`,
                    timestamp: new Date(),
                },
            ],
        });

        await admin.save();

        // Try sending email
        let emailSent = false;
        try {
            await sendAdminCredentials(email, name, adminId, tempPassword);
            emailSent = true;
        } catch (emailErr) {
            console.error('Email send error:', emailErr.message);
        }

        return res.status(201).json({
            message: emailSent
                ? `Admin assigned and email sent to ${email}`
                : `Admin created but email failed to send`,
            emailSent,
            admin: {
                adminId: admin.adminId,
                name: admin.name,
                email: admin.email,
                permissions: admin.permissions,
                isActive: admin.isActive,
            },
        });
    } catch (err) {
        console.error('Create admin error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
});

// PATCH /api/super-admin/admins/:id — update admin permissions/status
router.patch('/:id', authMiddleware, async (req, res) => {
    try {
        const { permissions, isActive } = req.body;
        const admin = await Admin.findById(req.params.id);

        if (!admin) {
            return res.status(404).json({ error: 'Admin not found' });
        }

        const logEntries = [];

        if (permissions !== undefined) {
            const oldPerms = admin.permissions.join(', ');
            admin.permissions = permissions;
            logEntries.push({
                action: 'Permissions Updated',
                details: `Permissions changed from [${oldPerms}] to [${permissions.join(', ')}] by Super Admin ${req.superAdmin.name}`,
                timestamp: new Date(),
            });
        }

        if (isActive !== undefined) {
            admin.isActive = isActive;
            logEntries.push({
                action: isActive ? 'Account Activated' : 'Account Deactivated',
                details: `Account ${isActive ? 'activated' : 'deactivated'} by Super Admin ${req.superAdmin.name}`,
                timestamp: new Date(),
            });
        }

        if (logEntries.length > 0) {
            admin.activityLog.push(...logEntries);
        }

        await admin.save();

        return res.json({
            message: 'Admin updated successfully',
            admin: {
                _id: admin._id,
                adminId: admin.adminId,
                name: admin.name,
                email: admin.email,
                permissions: admin.permissions,
                isActive: admin.isActive,
                passwordChanged: admin.passwordChanged,
                lastActive: admin.lastActive,
            },
        });
    } catch (err) {
        console.error('Update admin error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
});

export default router;
