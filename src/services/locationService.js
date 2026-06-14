// Location Service - GPS tracking and location updates
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';

const LOCATION_TASK_NAME = 'background-location-task';

// Callback ref — set by startLocationTracking, used by the background task
let _onLocationUpdate = null;
let _pollTimer        = null;  // fallback polling timer

// MUST be defined at top level for Expo background tasks to work
TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }) => {
  if (error) {
    console.error('Location task error:', error);
    return;
  }
  if (data && _onLocationUpdate) {
    const { locations } = data;
    if (locations && locations.length > 0) {
      const loc = locations[0];
      _onLocationUpdate({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        accuracy: loc.coords.accuracy,
        timestamp: loc.timestamp
      });
    }
  }
});

/**
 * Request location permissions
 */
export const requestLocationPermissions = async () => {
  try {
    const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
    if (foregroundStatus !== 'granted') {
      return { success: false, error: 'Foreground location permission not granted' };
    }

    const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
    if (backgroundStatus !== 'granted') {
      return { success: false, error: 'Background location permission not granted' };
    }

    return { success: true };
  } catch (error) {
    console.error('Error requesting permissions:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get current location
 */
export const getCurrentLocation = async () => {
  try {
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High
    });

    return {
      success: true,
      location: {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        timestamp: location.timestamp
      }
    };
  } catch (error) {
    console.error('Error getting location:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Start background location tracking
 */
export const startLocationTracking = async (onLocationUpdate) => {
  _onLocationUpdate = onLocationUpdate;

  try {
    // Check if task is already running — avoid double-start
    const alreadyRunning = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME)
      .catch(() => false);

    if (alreadyRunning) {
      console.log('[Location] Task already running — reusing');
      return { success: true };
    }

    console.log('[Location] Starting foreground service with notification...');
    await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
      accuracy: Location.Accuracy.High,
      timeInterval: 5000,
      distanceInterval: 10,
      foregroundService: {
        notificationTitle: '🛡️ Guard Mode Active',
        notificationBody: 'Raksha AI is monitoring for emergencies in background',
        notificationColor: '#FF6B35'
      }
    });

    console.log('[Location] ✅ Background tracking started with foreground service');
    console.log('[Location] 📱 Notification should now be visible in status bar');
    return { success: true };
  } catch (error) {
    // On Expo Go / Android without a proper dev build, the foreground service
    // permission is not available. Fall back to foreground polling silently.
    console.log('[Location] ⚠️ Foreground service unavailable:', error.message);
    console.log('[Location] 💡 This is expected in Expo Go - build a development APK for background support');
    console.log('[Location] 🔄 Falling back to foreground polling...');
    _startForegroundPolling(onLocationUpdate);
    return { success: true, fallback: true };
  }
};

/**
 * Fallback: poll location every 5s when background service isn't available
 */
const _startForegroundPolling = (onLocationUpdate) => {
  if (_pollTimer) clearInterval(_pollTimer);
  _pollTimer = setInterval(async () => {
    try {
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced
      });
      onLocationUpdate({
        latitude:  loc.coords.latitude,
        longitude: loc.coords.longitude,
        accuracy:  loc.coords.accuracy,
        timestamp: loc.timestamp
      });
    } catch (_) {}
  }, 5000);
};

/**
 * Stop background location tracking
 */
export const stopLocationTracking = async () => {
  // Stop polling fallback
  if (_pollTimer) {
    clearInterval(_pollTimer);
    _pollTimer = null;
  }

  try {
    const hasStarted = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);
    if (hasStarted) {
      await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
    }
    _onLocationUpdate = null;
    return { success: true };
  } catch (error) {
    console.error('Error stopping location tracking:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Generate shareable tracking link
 */
export const generateTrackingLink = (emergencyId) => {
  return `https://rakshaai.app/track/${emergencyId}`;
};

/**
 * Calculate distance between two coordinates (in meters)
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};
