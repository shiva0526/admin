import dotenv from 'dotenv';
dotenv.config();
import connectDB from './db.js';
import { sendAdminCredentials } from './mailer.js';

const testEmail = async () => {
    try {
        await connectDB();
        console.log('📧 Sending test email to 23020300700@reva.edu.in...');

        const result = await sendAdminCredentials(
            '23020300700@reva.edu.in',
            'Test Admin',
            'ADM-2024-001',
            'TmpP@ss#Test1234'
        );

        console.log('✅ Email sent successfully!');
        console.log('   Message ID:', result.MessageID);
        console.log('   To:', result.To);
        process.exit(0);
    } catch (err) {
        console.error('❌ Email failed:', err.message || err);
        if (err.code) console.error('   Error code:', err.code);
        if (err.statusCode) console.error('   Status code:', err.statusCode);
        process.exit(1);
    }
};

testEmail();
