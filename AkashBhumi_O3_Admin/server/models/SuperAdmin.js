import mongoose from 'mongoose';

const superAdminSchema = new mongoose.Schema({
    adminId: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const SuperAdmin = mongoose.model('SuperAdmin', superAdminSchema, 'superadmins');

export default SuperAdmin;
