import nodemailer from 'nodemailer';

// ─── HTML escape helper ───────────────────────────────────────────────────────
// Prevents XSS when interpolating user-supplied values into email HTML.
function escapeHtml(str: string): string {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ─── Transporter ──────────────────────────────────────────────────────────────
// Uses Gmail SMTP with an App Password (not your regular password).
// Set EMAIL_FROM and EMAIL_PASS in server/.env to enable.
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_FROM,
        pass: process.env.EMAIL_PASS,
    },
});

const credentialsSet = !!(process.env.EMAIL_FROM && process.env.EMAIL_PASS);

/** Base send helper — silently skips if credentials aren't configured */
async function send(to: string, subject: string, html: string): Promise<void> {
    if (!credentialsSet) {
        console.warn(`[email] skipped — EMAIL_FROM/EMAIL_PASS not set (would have sent to: ${to})`);
        return;
    }
    try {
        const info = await transporter.sendMail({
            from: `"CrimsonConnect 🩸" <${process.env.EMAIL_FROM}>`,
            to,
            subject,
            html,
        });
        console.log(`[email] sent → ${to} | messageId: ${info.messageId}`);
    } catch (err) {
        // Never let email failures crash the API
        console.error(`[email] failed to send to ${to}:`, err);
    }
}

// ─── Shared HTML wrapper ──────────────────────────────────────────────────────
const wrap = (body: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <style>
    body { font-family: sans-serif; background: #f9fafb; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 32px auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,.08); }
    .header { background: linear-gradient(135deg, #b91c1c, #7f1d1d); padding: 32px 24px; text-align: center; }
    .header h1 { color: #fff; margin: 0; font-size: 22px; }
    .header p  { color: #fca5a5; margin: 6px 0 0; font-size: 13px; }
    .body  { padding: 28px 24px; color: #1f2937; line-height: 1.6; }
    .card  { background: #fef2f2; border-left: 4px solid #b91c1c; border-radius: 8px; padding: 16px 20px; margin: 20px 0; }
    .card p { margin: 4px 0; font-size: 14px; }
    .card .label { font-weight: 600; color: #b91c1c; font-size: 12px; text-transform: uppercase; letter-spacing: .05em; }
    .btn { display: inline-block; margin-top: 20px; padding: 12px 28px; background: #b91c1c; color: #fff !important; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px; }
    .footer { background: #f3f4f6; padding: 16px 24px; text-align: center; color: #9ca3af; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🩸 CrimsonConnect</h1>
      <p>Connecting donors · Saving lives</p>
    </div>
    <div class="body">${body}</div>
    <div class="footer">© ${new Date().getFullYear()} CrimsonConnect / LifeShare · You are receiving this because you used our platform.</div>
  </div>
</body>
</html>
`;

// ─── 1. Donation Appointment Confirmation ─────────────────────────────────────
export async function sendDonationConfirmation(
    to: string,
    name: string,
    bloodType: string,
    donationDate: string,
    donationTime: string,
): Promise<void> {
    const html = wrap(`
        <p>Hi <strong>${escapeHtml(name)}</strong>,</p>
        <p>Your blood donation appointment has been successfully scheduled. Thank you for your generosity — you could save up to <strong>3 lives</strong>! ❤️</p>
        <div class="card">
            <p><span class="label">Blood Type</span><br/>${escapeHtml(bloodType)}</p>
            <p><span class="label">Date</span><br/>${escapeHtml(donationDate)}</p>
            <p><span class="label">Time</span><br/>${escapeHtml(donationTime)}</p>
        </div>
        <p>Please arrive 10 minutes early and stay hydrated. If you need to reschedule, log in to your account.</p>
        <p>Thank you for being a hero! 🦸</p>
    `);
    await send(to, '✅ Donation Appointment Confirmed — CrimsonConnect', html);
}

// ─── 2. Emergency SOS Alert ───────────────────────────────────────────────────
export async function sendEmergencyAlert(
    to: string,
    patientName: string,
    bloodGroup: string,
    hospital: string,
    phone: string,
): Promise<void> {
    const html = wrap(`
        <p style="color:#b91c1c;font-weight:700;font-size:18px;">🚨 URGENT BLOOD REQUEST</p>
        <p>An emergency blood request has been filed on CrimsonConnect. Please respond immediately if you can help.</p>
        <div class="card">
            <p><span class="label">Patient</span><br/>${escapeHtml(patientName)}</p>
            <p><span class="label">Blood Group Needed</span><br/><strong style="font-size:18px;color:#b91c1c;">${escapeHtml(bloodGroup)}</strong></p>
            <p><span class="label">Hospital</span><br/>${escapeHtml(hospital)}</p>
            <p><span class="label">Contact</span><br/>${escapeHtml(phone)}</p>
            <p><span class="label">Time</span><br/>${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p>
        </div>
        <p>Please contact the family directly at the number above if you can donate or assist.</p>
        <a class="btn" href="tel:${escapeHtml(phone)}">📞 Call Now</a>
    `);
    const alertTo = process.env.EMAIL_ALERT_TO || to;
    await send(alertTo, `🚨 URGENT: ${escapeHtml(bloodGroup)} blood needed at ${escapeHtml(hospital)}`, html);
}

// ─── 3. Camp Registration Confirmation ───────────────────────────────────────
export async function sendCampRegistrationConfirmation(
    to: string,
    name: string,
    campName: string,
    campDate: string,
    campLocation: string,
): Promise<void> {
    const html = wrap(`
        <p>Hi <strong>${escapeHtml(name)}</strong>,</p>
        <p>You're registered for the upcoming blood donation camp! 🎉 We'll be expecting you.</p>
        <div class="card">
            <p><span class="label">Camp</span><br/>${escapeHtml(campName)}</p>
            <p><span class="label">Date</span><br/>${escapeHtml(campDate)}</p>
            <p><span class="label">Location</span><br/>${escapeHtml(campLocation)}</p>
        </div>
        <p>Please don't eat a heavy meal in the 3 hours before donating. Drink plenty of water!</p>
        <p>See you there — thank you for signing up! 💪</p>
    `);
    await send(to, `🩸 Camp Registration Confirmed: ${escapeHtml(campName)}`, html);
}

// ─── 4. Donor Responded Notification (to seeker) ────────────────────────────
export async function sendResponderNotification(
    to: string,
    seekerName: string,
    bloodGroup: string,
    hospital: string,
): Promise<void> {
    const html = wrap(`
        <p>Hi <strong>${escapeHtml(seekerName)}</strong>,</p>
        <p>Great news! Someone has responded to your blood request and is willing to help. ❤️</p>
        <div class="card">
            <p><span class="label">Blood Group</span><br/>${escapeHtml(bloodGroup)}</p>
            <p><span class="label">Hospital</span><br/>${escapeHtml(hospital)}</p>
            <p><span class="label">Status</span><br/>A donor has marked your request as responded</p>
        </div>
        <p>Please check your CrimsonConnect account for further details. The blood bank will coordinate with you.</p>
        <p>We hope your loved one recovers quickly. 🙏</p>
    `);
    await send(to, '❤️ Someone Responded to Your Blood Request — CrimsonConnect', html);
}

// ─── Password Reset OTP ───────────────────────────────────────────────────────
export async function sendPasswordResetOTP(
    to: string,
    name: string,
    otp: string,
): Promise<void> {
    const html = wrap(`
        <p>Hi <strong>${escapeHtml(name)}</strong>,</p>
        <p>We received a request to reset the password for your CrimsonConnect account.</p>
        <div class="card" style="text-align:center;">
            <p><span class="label">Your Reset Code</span></p>
            <p style="font-size:2rem;font-weight:bold;letter-spacing:0.5rem;color:#c0392b;">${escapeHtml(otp)}</p>
            <p style="color:#666;font-size:0.85rem;">This code expires in <strong>15 minutes</strong></p>
        </div>
        <p>Enter this code on the password reset page to set a new password.</p>
        <p>If you did not request a password reset, you can safely ignore this email — your account remains secure.</p>
    `);
    await send(to, '🔐 Your Password Reset Code — CrimsonConnect', html);
}
