// Notification Service
// SMS is sent directly to Twilio's REST API from the app (no backend needed).
// expo-notifications is stubbed in Expo Go (not supported there).

import Constants from 'expo-constants';

const isExpoGo = Constants.appOwnership === 'expo';

// ─── Pure-JS base64 encoder (btoa is undefined in React Native / Hermes) ─────
const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const base64Encode = (str) => {
  const bytes = Array.from(str).map((c) => c.charCodeAt(0));
  let result = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i], b1 = bytes[i + 1] ?? 0, b2 = bytes[i + 2] ?? 0;
    result +=
      BASE64_CHARS[b0 >> 2] +
      BASE64_CHARS[((b0 & 3) << 4) | (b1 >> 4)] +
      (bytes[i + 1] !== undefined ? BASE64_CHARS[((b1 & 15) << 2) | (b2 >> 6)] : '=') +
      (bytes[i + 2] !== undefined ? BASE64_CHARS[b2 & 63] : '=');
  }
  return result;
};

// ─── Twilio config ────────────────────────────────────────────────────────────
// Values come from .env (never committed to git).
// .env is in .gitignore — copy .env.example and fill in your credentials.
const TWILIO_SID   = process.env.EXPO_PUBLIC_TWILIO_ACCOUNT_SID;
const TWILIO_TOKEN = process.env.EXPO_PUBLIC_TWILIO_AUTH_TOKEN;
const TWILIO_FROM  = process.env.EXPO_PUBLIC_TWILIO_PHONE_NUMBER;

const TWILIO_URL = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_SID}/Messages.json`;

// Quick sanity check on startup
console.log('[SMS] Twilio ready — SID:', TWILIO_SID, '| From:', TWILIO_FROM);

// ─── Stub used in Expo Go for push notifications ──────────────────────────────
const stub = (name) => async (..._args) => {
  console.log(`[Notifications] '${name}' skipped — not supported in Expo Go`);
  return { success: false, error: 'Not supported in Expo Go' };
};

// ─── Real push notification implementation ────────────────────────────────────
let _impl = null;

const getImpl = async () => {
  if (_impl) return _impl;
  const Notifications = await import('expo-notifications');
  const Device        = await import('expo-device');
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList:   true,
      shouldPlaySound:  true,
      shouldSetBadge:   true,
    }),
  });
  _impl = { Notifications, Device };
  return _impl;
};

// ─── Core: send one SMS via Twilio REST ───────────────────────────────────────
const sendTwilioSMS = async (toPhone, message) => {
  if (!TWILIO_SID || !TWILIO_TOKEN || !TWILIO_FROM) {
    console.warn('[SMS] Twilio env vars missing — check .env');
    return { success: false, error: 'Twilio not configured' };
  }

  // Debug: confirm what credentials the app is actually using
  console.log('[SMS] Using SID:', TWILIO_SID);
  console.log('[SMS] Token starts with:', TWILIO_TOKEN?.slice(0, 6), '... length:', TWILIO_TOKEN?.length);
  console.log('[SMS] From:', TWILIO_FROM);

  // Twilio requires E.164 format: strip everything except digits and leading +
  const to = toPhone.startsWith('+')
    ? toPhone.replace(/[^\d+]/g, '')
    : '+91' + toPhone.replace(/\D/g, ''); // default to India if no country code

  const body = new URLSearchParams({ To: to, From: TWILIO_FROM, Body: message });

  // Use pure-JS base64 encoder — Buffer and btoa are both unavailable in Hermes
  const credentials = base64Encode(`${TWILIO_SID}:${TWILIO_TOKEN}`);

  try {
    const res = await fetch(TWILIO_URL, {
      method:  'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type':  'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error(`[SMS] Twilio error ${res.status}:`, data.message || data);
      return { success: false, error: data.message || `HTTP ${res.status}` };
    }

    console.log(`[SMS] ✅ Sent to ${to} — SID: ${data.sid}`);
    return { success: true, sid: data.sid };
  } catch (err) {
    console.error('[SMS] Network error:', err.message);
    return { success: false, error: err.message };
  }
};

// ─── Exported functions ───────────────────────────────────────────────────────

export const requestNotificationPermissions = isExpoGo
  ? stub('requestNotificationPermissions')
  : async () => {
      try {
        const { Notifications, Device } = await getImpl();
        if (!Device.isDevice) {
          return { success: false, error: 'Notifications only work on physical devices' };
        }
        const { status: existing } = await Notifications.getPermissionsAsync();
        let final = existing;
        if (existing !== 'granted') {
          const { status } = await Notifications.requestPermissionsAsync();
          final = status;
        }
        return final === 'granted'
          ? { success: true }
          : { success: false, error: 'Notification permission not granted' };
      } catch (error) {
        console.error('Error requesting notification permission:', error);
        return { success: false, error: error.message };
      }
    };

export const getPushToken = isExpoGo
  ? stub('getPushToken')
  : async () => {
      try {
        const { Notifications } = await getImpl();
        const token = await Notifications.getExpoPushTokenAsync({
          projectId: Constants.expoConfig?.extra?.eas?.projectId,
        });
        return { success: true, token: token.data };
      } catch (error) {
        console.error('Error getting push token:', error);
        return { success: false, error: error.message };
      }
    };

/**
 * sendEmergencyAlert — called per contact from emergencyService.
 * Sends a real SMS via Twilio REST API directly from the app.
 */
export const sendEmergencyAlert = async (phone, email, location, emergencyId) => {
  const mapsUrl  = `https://maps.google.com/?q=${location.latitude},${location.longitude}`;
  const trackUrl = `https://rakshaai.app/track/${emergencyId}`;
  const message  =
    `🚨 EMERGENCY ALERT from Raksha AI\n` +
    `Your contact may be in danger!\n\n` +
    `📍 Location: ${mapsUrl}\n` +
    `🔴 Live Track: ${trackUrl}\n` +
    `🕐 Time: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}\n\n` +
    `Please check on them or call emergency services immediately.`;

  const result = await sendTwilioSMS(phone, message);

  if (result.success && !isExpoGo) {
    // Also show a local push notification confirming the SMS was sent
    try {
      const { Notifications } = await getImpl();
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🚨 SMS Alert Sent',
          body:  `Emergency SMS sent to ${phone}`,
          sound: true,
        },
        trigger: null,
      });
    } catch (_) {}
  }

  return result;
};

export const showLocalNotification = isExpoGo
  ? stub('showLocalNotification')
  : async (title, body, data = {}) => {
      try {
        const { Notifications } = await getImpl();
        await Notifications.scheduleNotificationAsync({
          content: { title, body, data, sound: true },
          trigger: null,
        });
        return { success: true };
      } catch (error) {
        console.error('Error showing notification:', error);
        return { success: false, error: error.message };
      }
    };

export const cancelAllNotifications = isExpoGo
  ? stub('cancelAllNotifications')
  : async () => {
      try {
        const { Notifications } = await getImpl();
        await Notifications.cancelAllScheduledNotificationsAsync();
        return { success: true };
      } catch (error) {
        console.error('Error canceling notifications:', error);
        return { success: false, error: error.message };
      }
    };

// Kept for backward compat — no longer needed but don't break imports
export const triggerEmergencySMS = async () => ({ success: true });

export const notificationService = {
  requestNotificationPermissions,
  getPushToken,
  sendEmergencyAlert,
  showLocalNotification,
  cancelAllNotifications,
};
