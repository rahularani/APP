/**
 * Raksha AI — Firebase Cloud Functions
 *
 * sendEmergencySMS  — HTTPS callable
 *   Called by the app when SOS is triggered.
 *   Sends a real SMS to every emergency contact via Twilio.
 *
 * Environment variables (set via `firebase functions:secrets:set`):
 *   TWILIO_ACCOUNT_SID   — from console.twilio.com
 *   TWILIO_AUTH_TOKEN    — from console.twilio.com
 *   TWILIO_PHONE_NUMBER  — your Twilio number, e.g. +15551234567
 */

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { setGlobalOptions }   = require('firebase-functions/v2');
const admin                  = require('firebase-admin');

admin.initializeApp();

// Deploy functions to us-central1 by default
setGlobalOptions({ region: 'us-central1' });

/**
 * sendEmergencySMS
 *
 * Request payload:
 *   {
 *     emergencyId: string,
 *     userId:      string,
 *     location:    { latitude: number, longitude: number },
 *     triggerType: string   // 'manual' | 'codeword' | 'volume'
 *   }
 *
 * Returns:
 *   { success: true, sent: number, failed: number, results: [...] }
 */
exports.sendEmergencySMS = onCall(
  {
    // Secrets are injected as process.env at runtime — never in the app bundle
    secrets: ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_PHONE_NUMBER'],
  },
  async (request) => {
    // ── Auth guard ──────────────────────────────────────────────────────────
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Must be signed in to send SOS');
    }

    const { emergencyId, userId, location, triggerType } = request.data;

    if (!emergencyId || !userId || !location) {
      throw new HttpsError('invalid-argument', 'emergencyId, userId and location are required');
    }

    // Caller must match the authenticated user
    if (request.auth.uid !== userId) {
      throw new HttpsError('permission-denied', 'userId does not match authenticated user');
    }

    // ── Fetch emergency contacts from Firestore ─────────────────────────────
    const db = admin.firestore();
    const snapshot = await db
      .collection('emergency_contacts')
      .where('userId', '==', userId)
      .get();

    if (snapshot.empty) {
      return { success: true, sent: 0, failed: 0, message: 'No emergency contacts found' };
    }

    // ── Build message ───────────────────────────────────────────────────────
    const mapsUrl  = `https://maps.google.com/?q=${location.latitude},${location.longitude}`;
    const trackUrl = `https://rakshaai.app/track/${emergencyId}`;
    const triggerLabel = {
      manual:   'the SOS button',
      codeword: 'a voice code word',
      volume:   'the volume button pattern',
    }[triggerType] || 'an emergency trigger';

    const message =
      `🚨 EMERGENCY ALERT from Raksha AI\n\n` +
      `Your contact activated an emergency using ${triggerLabel}.\n\n` +
      `📍 Location: ${mapsUrl}\n` +
      `🔴 Live Track: ${trackUrl}\n` +
      `🕐 Time: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}\n\n` +
      `Please check on them immediately or call emergency services.`;

    // ── Init Twilio ─────────────────────────────────────────────────────────
    const twilio = require('twilio');
    const client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;

    // ── Send SMS to each contact ────────────────────────────────────────────
    const results = await Promise.allSettled(
      snapshot.docs.map(async (docSnap) => {
        const contact = docSnap.data();
        const toNumber = contact.phone?.replace(/\s/g, ''); // strip spaces

        if (!toNumber) {
          return { contact: contact.name, status: 'skipped', reason: 'no phone number' };
        }

        try {
          const msg = await client.messages.create({
            body: message,
            from: fromNumber,
            to:   toNumber,
          });
          console.log(`[SMS] Sent to ${contact.name} (${toNumber}): ${msg.sid}`);
          return { contact: contact.name, status: 'sent', sid: msg.sid };
        } catch (err) {
          console.error(`[SMS] Failed for ${contact.name} (${toNumber}):`, err.message);
          return { contact: contact.name, status: 'failed', error: err.message };
        }
      })
    );

    const settled = results.map((r) => r.value || r.reason);
    const sent    = settled.filter((r) => r.status === 'sent').length;
    const failed  = settled.filter((r) => r.status === 'failed').length;

    // ── Log summary to emergency event ──────────────────────────────────────
    await db
      .collection('emergency_events')
      .doc(emergencyId)
      .update({
        smsSent:    sent,
        smsFailed:  failed,
        smsResults: settled,
        smsTime:    new Date().toISOString(),
      })
      .catch(() => {}); // non-fatal

    console.log(`[SMS] Summary — sent: ${sent}, failed: ${failed}`);
    return { success: true, sent, failed, results: settled };
  }
);
