import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema({
    action: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    details: { type: String, default: '' },
});

const adminSchema = new mongoose.Schema({
    adminId: {
        type: String,
        required: true,
        unique: true,
    },
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        default: 'admin',
    },
    permissions: {
        type: [String],
        default: ['read'],
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    passwordChanged: {
        type: Boolean,
        default: false,
    },
    temporaryPassword: {
        type: String,
        required: true,
    },
    lastActive: {
        type: Date,
        default: null,
    },
    activityLog: {
        type: [activityLogSchema],
        default: [],
    },
    assignedBy: {
        type: String,
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const Admin = mongoose.model('Admin', adminSchema, 'admins');

export default Admin;
