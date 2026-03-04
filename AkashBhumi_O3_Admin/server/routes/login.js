import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import SuperAdmin from '../models/SuperAdmin.js';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

// POST /api/super-admin/login
router.post('/login', async (req, res) => {
    try {
        const { adminId, password } = req.body;

        if (!adminId || !password) {
            return res.status(400).json({ error: 'Admin ID and password are required' });
        }

        const superAdmin = await SuperAdmin.findOne({ adminId: String(adminId) });

        if (!superAdmin) {
            return res.status(401).json({ error: 'Invalid ID or password. Try again.' });
        }

        const isMatch = await bcrypt.compare(password, superAdmin.password);

        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid ID or password. Try again.' });
        }

        const token = jwt.sign(
            { id: superAdmin._id, adminId: superAdmin.adminId, name: superAdmin.name },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.cookie('superadmin_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000, // 24 hours
        });

        return res.json({
            message: 'Login successful',
            superAdmin: {
                adminId: superAdmin.adminId,
                name: superAdmin.name,
            },
        });
    } catch (err) {
        console.error('Login error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/super-admin/logout
router.post('/logout', (req, res) => {
    res.clearCookie('superadmin_token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
    });
    return res.json({ message: 'Logged out successfully' });
});

// GET /api/super-admin/me — check auth status
router.get('/me', async (req, res) => {
    const token = req.cookies?.superadmin_token;
    if (!token) {
        return res.status(401).json({ error: 'Not authenticated' });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        return res.json({ superAdmin: { adminId: decoded.adminId, name: decoded.name } });
    } catch {
        return res.status(401).json({ error: 'Invalid token' });
    }
});

export default router;
