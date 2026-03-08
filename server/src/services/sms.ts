import twilio from 'twilio';

// ─── Twilio client ─────────────────────────────────────────────────────────────
// Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_FROM_NUMBER in server/.env
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_FROM_NUMBER;

const credentialsSet = !!(accountSid && authToken && fromNumber);
const client = credentialsSet ? twilio(accountSid, authToken) : null;

/** Low-level send — silently skips if credentials aren't configured */
async function sendSMS(to: string, body: string): Promise<void> {
    if (!client || !fromNumber) {
        console.warn(`[sms] skipped — Twilio credentials not set (would have sent to: ${to})`);
        return;
    }
    // Strip non-digit chars for safety, then add +
    const cleaned = to.replace(/[^\d+]/g, '');
    try {
        const msg = await client.messages.create({
            from: fromNumber,
            to: cleaned,
            body,
        });
        console.log(`[sms] sent → ${cleaned} | sid: ${msg.sid}`);
    } catch (err) {
        // Never let SMS failures crash the API
        console.error(`[sms] failed to send to ${cleaned}:`, err);
    }
}

// ─── 1. Emergency SOS SMS ─────────────────────────────────────────────────────
// Sent to the alert phone number (blood banks / admin) when an emergency is filed.
export async function sendEmergencySMS(
    to: string,
    patientName: string,
    bloodGroup: string,
    hospital: string,
    contactPhone: string,
): Promise<void> {
    const body =
        `🚨 URGENT BLOOD NEEDED\n` +
        `Patient: ${patientName}\n` +
        `Blood Group: ${bloodGroup}\n` +
        `Hospital: ${hospital}\n` +
        `Contact: ${contactPhone}\n` +
        `— CrimsonConnect Emergency`;
    await sendSMS(to, body);
}

// ─── 2. Donor Response SMS ───────────────────────────────────────────────────
// Sent to the seeker's phone when a donor responds to their request.
export async function sendResponderSMS(
    to: string,
    seekerName: string,
    bloodGroup: string,
): Promise<void> {
    const body =
        `Hi ${seekerName}, someone responded to your ${bloodGroup} blood request on CrimsonConnect! ` +
        `Please log in to view details. — CrimsonConnect`;
    await sendSMS(to, body);
}
