import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from './db.js';
import loginRoutes from './routes/login.js';
import adminRoutes from './routes/admins.js';
import logRoutes from './routes/logs.js';
import authRoutes from './routes/auth.js';
import SuperAdmin from './models/SuperAdmin.js';
import Admin from './models/Admin.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    // Allow Vite dev server on common ports
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use('/api/super-admin', loginRoutes);
app.use('/api/super-admin/admins', adminRoutes);
app.use('/api/super-admin/logs', logRoutes);
app.use('/api/auth', authRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Ensure default super admin and admin exist for development logins
async function ensureDefaultAccounts() {
    // Default Super Admin
    const existingSuper = await SuperAdmin.findOne({ adminId: '10001' });
    if (!existingSuper) {
        const hashedPassword = await bcrypt.hash('SuperAdmin@123', 10);
        await SuperAdmin.create({
            adminId: '10001',
            password: hashedPassword,
            name: 'Super Admin',
        });
        console.log('✅ Seeded default Super Admin (10001 / SuperAdmin@123)');
    }

    // Default Admin
    const existingAdmin = await Admin.findOne({ adminId: 'cnit18' });
    if (!existingAdmin) {
        const hashedPassword = await bcrypt.hash('Admin@123', 10);
        await Admin.create({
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
                details: 'Admin account created by Super Admin (auto-seed)',
                timestamp: new Date()
            }]
        });
        console.log('✅ Seeded default Admin (cnit18 / Admin@123)');
    }
}

// Connect to MongoDB, ensure default accounts, and start server
connectDB().then(async () => {
    try {
        await ensureDefaultAccounts();
    } catch (err) {
        console.error('Error seeding default accounts:', err.message || err);
    }

    app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
    });
});
