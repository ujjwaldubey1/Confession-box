/* ══════════════════════════════════════════════════════════════════
   EMAIL SERVICE — EmailJS Integration
   ══════════════════════════════════════════════════════════════════

   SETUP INSTRUCTIONS:
   1. Go to https://www.emailjs.com/ and create a free account
   2. Add an email service (Gmail, Outlook, etc.) → copy SERVICE_ID
   3. Create an email template for "response notification" (creator gets email when crush answers):
        - In the template, set the "To" field to: {{to_email}}  (so the link sender receives the email)
        - Add variables: {{to_email}}, {{crush_name}}, {{question}}, {{answer}}, {{tracking_link}}
   4. In EmailJS dashboard, ensure your service allows sending to a dynamic "To" if required by your plan
   5. Copy your TEMPLATE_ID and PUBLIC_KEY and paste below
   
   TEMPLATE EXAMPLE (paste into EmailJS template editor):
   ─────────────────────────────────────────────────
   Subject: 💕 Someone answered your confession!

   Hey there!

   Great news! {{crush_name}} has answered your question:
   "{{question}}"

   Their answer: {{answer}}

   View full details: {{tracking_link}}

   Good luck! 💕
   — CrushConfess
   ─────────────────────────────────────────────────
   ══════════════════════════════════════════════════════════════════ */

import emailjs from '@emailjs/browser';

// ⚠️  REPLACE THESE WITH YOUR REAL EMAILJS CREDENTIALS
const SERVICE_ID = 'service_r0mdw2r';   // e.g. 'service_abc123'
const TEMPLATE_ID = 'template_xs249rj';  // e.g. 'template_xyz789'
const PUBLIC_KEY = '9YqtQzPLcV3nAFXXx';    // e.g. 'u_AbCdEfGhIjK'

// Track whether EmailJS has been initialized
let initialized = false;

function ensureInit() {
    if (!initialized) {
        emailjs.init(PUBLIC_KEY);
        initialized = true;
    }
}

/**
 * Send a notification email to the confession creator when the crush responds.
 * In EmailJS: set your template "To" field to {{to_email}} and enable dynamic recipient if required.
 *
 * @param {Object} params
 * @param {string} params.toEmail      - Creator's email address (link sender)
 * @param {string} params.crushName    - Display name of the crush
 * @param {string} params.question     - The original confession question
 * @param {string} params.answer       - The crush's selected answer
 * @param {string} params.trackingLink - URL to the tracking dashboard
 * @returns {Promise<boolean>} true if email sent, false otherwise
 */
export async function sendResponseNotification({ toEmail, crushName, question, answer, trackingLink }) {
    const email = (toEmail || '').trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        console.error('[CrushConfess] ❌ Cannot send notification: invalid or missing toEmail', { toEmail });
        return false;
    }

    ensureInit();

    const params = {
        to_email: email,
        crush_name: crushName || 'Someone',
        question: question || '',
        answer: answer || '',
        tracking_link: trackingLink || '',
    };

    const trySend = async () => {
        await emailjs.send(SERVICE_ID, TEMPLATE_ID, params);
    };

    try {
        await trySend();
        console.log('[CrushConfess] ✅ Notification email sent to', email);
        return true;
    } catch (error) {
        console.error('[CrushConfess] ❌ Failed to send email:', error?.text || error?.message || error);
        // Retry once after a short delay (e.g. network blip)
        try {
            await new Promise(r => setTimeout(r, 2000));
            await trySend();
            console.log('[CrushConfess] ✅ Notification email sent on retry to', email);
            return true;
        } catch (retryError) {
            console.error('[CrushConfess] ❌ Retry also failed:', retryError?.text || retryError?.message || retryError);
            return false;
        }
    }
}

/**
 * Check whether email sending is configured.
 */
export function isEmailConfigured() {
    return true;
}
