// Notification Service
// Emergency SMS sent via Twilio REST API
// expo-notifications is stubbed in Expo Go (not supported there).

import Constants from 'expo-constants';

const isExpoGo = Constants.appOwnership === 'expo';

// ─── Twilio config ────────────────────────────────────────────────────────────
const TWILIO_ACCOUNT_SID = process.env.EXPO_PUBLIC_TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN  = process.env.EXPO_PUBLIC_TWILIO_AUTH_TOKEN;
const TWILIO_PHONE       = process.env.EXPO_PUBLIC_TWILIO_PHONE_NUMBER;
const TWILIO_URL         = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`;

// Base64 encode for Twilio Basic Auth (pure JS implementation)
function base64Encode(str) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let output = '';
  let i = 0;
  
  while (i < str.length) {
    const a = str.charCodeAt(i++);
    const b = i < str.length ? str.charCodeAt(i++) : 0;
    const c = i < str.length ? str.charCodeAt(i++) : 0;
    
    const bitmap = (a << 16) | (b << 8) | c;
    
    output += chars[(bitmap >> 18) & 63];
    output += chars[(bitmap >> 12) & 63];
    output += b ? chars[(bitmap >> 6) & 63] : '=';
    output += c ? chars[bitmap & 63] : '=';
  }
  
  return output;
}

// ─── Stub used in Expo Go for push notifications ─────────────────────────────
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

// ─── Core: send SMS via Twilio ───────────────────────────────────────────────
const sendTwilioSMS = async (toPhone, message) => {
  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_PHONE) {
    console.error('[SMS] Twilio credentials not configured');
    return { success: false, error: 'Twilio not configured' };
  }

  // Ensure phone number has country code
  let formattedPhone = toPhone.trim();
  
  // If number doesn't start with +, add it
  if (!formattedPhone.startsWith('+')) {
    // Remove any spaces, dashes, or parentheses
    formattedPhone = formattedPhone.replace(/[\s\-()]/g, '');
    
    // Indian mobile numbers: 10 digits starting with 6, 7, 8, or 9
    if (formattedPhone.length === 10 && /^[6-9]\d{9}$/.test(formattedPhone)) {
      formattedPhone = '+91' + formattedPhone;
      console.log('[SMS] Detected Indian number, adding +91');
    }
    // If it's 12 digits starting with 91 (India with 91 prefix), add +
    else if (formattedPhone.length === 12 && formattedPhone.startsWith('91')) {
      formattedPhone = '+' + formattedPhone;
      console.log('[SMS] Detected Indian number with 91 prefix, adding +');
    }
    // US numbers: 10 digits NOT starting with 6-9
    else if (formattedPhone.length === 10 && /^\d{10}$/.test(formattedPhone)) {
      formattedPhone = '+1' + formattedPhone;
      console.log('[SMS] Detected US number, adding +1');
    }
    // If it's 11 digits starting with 1 (US with 1 prefix), add +
    else if (formattedPhone.length === 11 && formattedPhone.startsWith('1')) {
      formattedPhone = '+' + formattedPhone;
      console.log('[SMS] Detected US number with 1 prefix, adding +');
    }
    // Otherwise, try to guess based on length
    else {
      console.warn('[SMS] Ambiguous format, adding + only:', formattedPhone);
      formattedPhone = '+' + formattedPhone;
    }
  }

  console.log('[SMS] Twilio sending to:', formattedPhone);

  try {
    // Prepare Basic Auth
    const authString = `${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`;
    const authHeader = `Basic ${base64Encode(authString)}`;

    // Prepare form data
    const formData = new URLSearchParams();
    formData.append('To', formattedPhone);
    formData.append('From', TWILIO_PHONE);
    formData.append('Body', message);

    const res = await fetch(TWILIO_URL, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error(`[SMS] Twilio error ${res.status}:`, data.message || data.code);
      return { success: false, error: data.message || `Error ${res.status}` };
    }

    console.log(`[SMS] ✅ Sent to ${formattedPhone} — SID: ${data.sid}`);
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
 * Sends a real SMS via Twilio.
 */
export const sendEmergencyAlert = async (phone, email, location, emergencyId) => {
  const mapsUrl = `https://maps.google.com/?q=${location.latitude},${location.longitude}`;
  
  // Short message to fit in 160 characters (single SMS)
  const message = `🚨 EMERGENCY! Your contact needs help. Location: ${mapsUrl}`;

  return sendTwilioSMS(phone, message);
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
        console.log(`[Notification] Shown: ${title}`);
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

// Kept for backward compat
export const triggerEmergencySMS = async () => ({ success: true });

export const notificationService = {
  requestNotificationPermissions,
  getPushToken,
  sendEmergencyAlert,
  showLocalNotification,
  cancelAllNotifications,
};
