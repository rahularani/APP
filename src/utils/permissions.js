// Centralized permissions management
import * as Location from 'expo-location';
import { Audio } from 'expo-av';
import Constants from 'expo-constants';

const isExpoGo = Constants.appOwnership === 'expo';

/**
 * Request all necessary permissions for the app
 */
export const requestAllPermissions = async () => {
  const results = {
    location: false,
    audio: false,
    notifications: false,
    errors: []
  };

  // Location permissions
  try {
    const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
    const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
    results.location = foregroundStatus === 'granted' && backgroundStatus === 'granted';
    if (!results.location) results.errors.push('Location permissions not granted');
  } catch (error) {
    results.errors.push(`Location permission error: ${error.message}`);
  }

  // Audio permissions
  try {
    const { status } = await Audio.requestPermissionsAsync();
    results.audio = status === 'granted';
    if (!results.audio) results.errors.push('Microphone permission not granted');
  } catch (error) {
    results.errors.push(`Audio permission error: ${error.message}`);
  }

  // Notification permissions — not supported in Expo Go
  if (isExpoGo) {
    console.log('[Permissions] Notification permissions skipped in Expo Go');
    results.notifications = false;
  } else {
    try {
      const Notifications = await import('expo-notifications');
      const { status } = await Notifications.requestPermissionsAsync();
      results.notifications = status === 'granted';
      if (!results.notifications) results.errors.push('Notification permission not granted');
    } catch (error) {
      results.errors.push(`Notification permission error: ${error.message}`);
    }
  }

  return results;
};

/**
 * Check if all critical permissions are granted
 */
export const checkCriticalPermissions = async () => {
  const locationStatus = await Location.getForegroundPermissionsAsync();
  const audioStatus = await Audio.getPermissionsAsync();

  return {
    allGranted: locationStatus.granted && audioStatus.granted,
    location: locationStatus.granted,
    audio: audioStatus.granted
  };
};
