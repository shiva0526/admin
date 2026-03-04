import bcrypt from 'bcryptjs';
import connectDB from './db.js';
import SuperAdmin from './models/SuperAdmin.js';

const seedSuperAdmin = async () => {
    try {
        await connectDB();

        const existing = await SuperAdmin.findOne({ adminId: '10001' });
        if (existing) {
            console.log('⚠️  Super admin already exists (adminId: 10001). Skipping seed.');
            process.exit(0);
        }

        const hashedPassword = await bcrypt.hash('SuperAdmin@123', 10);

        const superAdmin = new SuperAdmin({
            adminId: '10001',
            password: hashedPassword,
            name: 'Super Admin',
        });

        await superAdmin.save();
        console.log('✅ Super admin seeded successfully!');
        console.log('   Admin ID: 10001');
        console.log('   Password: SuperAdmin@123');
        process.exit(0);
    } catch (err) {
        console.error('❌ Seed error:', err.message);
        process.exit(1);
    }
};

seedSuperAdmin();
