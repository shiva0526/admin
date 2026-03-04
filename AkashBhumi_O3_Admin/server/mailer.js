import postmark from 'postmark';
import dotenv from 'dotenv';
dotenv.config();

// In development, allow running without a real Postmark API key.
// If POSTMARK_API_KEY is missing, we create a "no-op" mailer that just logs.
const apiKey = process.env.POSTMARK_API_KEY;
let client = null;

if (apiKey) {
  client = new postmark.ServerClient(apiKey);
} else {
  console.warn('POSTMARK_API_KEY not set — email sending is disabled (dev mode).');
}

export const sendAdminCredentials = async (adminEmail, adminName, adminId, tempPassword) => {
  if (!client) {
    console.log(`[DEV] Skipping email send to ${adminEmail} (no POSTMARK_API_KEY configured).`);
    return { disabled: true };
  }

  const htmlBody = `
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #e2e8f0; padding: 40px; border-radius: 16px;">
      <h1 style="color: #22c55e; font-size: 24px; margin-bottom: 24px;">Welcome to Akash Bhumi</h1>
      <p style="margin-bottom: 16px;">Hi <strong>${adminName}</strong>,</p>
      <p style="margin-bottom: 24px;">You have been assigned as an <strong>Admin</strong> on Akash Bhumi.</p>
      <div style="background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
        <p style="margin: 0 0 8px 0; color: #94a3b8;">Your login credentials:</p>
        <p style="margin: 0 0 4px 0;"><strong>Admin ID:</strong> ${adminId}</p>
        <p style="margin: 0;"><strong>Temporary Password:</strong> ${tempPassword}</p>
      </div>
      <p style="color: #f59e0b; margin-bottom: 24px;">⚠️ Please log in and change your password immediately.</p>
      <a href="${process.env.APP_URL || 'http://localhost:5173'}/admin/login" 
         style="display: inline-block; background: #22c55e; color: #0f172a; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: 600;">
        Login Now
      </a>
      <hr style="border: none; border-top: 1px solid #334155; margin: 32px 0;" />
      <p style="color: #64748b; font-size: 12px;">If you did not expect this email, please contact support.</p>
      <p style="color: #64748b; font-size: 12px;">— Super Admin Team</p>
    </div>
  `;

  const textBody = `Hi ${adminName},

You have been assigned as an Admin on Akash Bhumi.

Your login credentials:
  Admin ID: ${adminId}
  Temporary Password: ${tempPassword}

Please log in and change your password immediately.
Login here: ${process.env.APP_URL || 'http://localhost:5173'}/admin/login

If you did not expect this email, please contact support.

— Super Admin Team`;

  return client.sendEmail({
    From: process.env.MAIL_FROM || 'noreply@akashbhumi.com',
    To: adminEmail,
    Subject: `You've been assigned as Admin — Akash Bhumi`,
    HtmlBody: htmlBody,
    TextBody: textBody,
    MessageStream: 'outbound',
  });
};

export default client;
