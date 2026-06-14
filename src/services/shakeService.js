// Shake Detection Service - Works in Background
// Uses device accelerometer to detect vigorous shaking motion
// This WORKS in background because accelerometer is always accessible

import { Accelerometer } from 'expo-sensors';

const SHAKE_THRESHOLD = 3.0; // Sensitivity (higher = needs stronger shake)
const SHAKE_COUNT_THRESHOLD = 3; // Number of shakes needed
const SHAKE_WINDOW_MS = 2000; // Time window for shakes (2 seconds)

class ShakeService {
  constructor() {
    this.isListening = false;
    this.subscription = null;
    this.onShakeDetected = null;
    this.shakeCount = 0;
    this.lastShakeTime = 0;
    this.resetTimer = null;
  }

  async startListening(callback) {
    if (this.isListening) return { success: true };

    this.onShakeDetected = callback;
    this.shakeCount = 0;
    this.lastShakeTime = 0;

    try {
      // Check if accelerometer is available
      const available = await Accelerometer.isAvailableAsync();
      if (!available) {
        console.warn('[Shake] Accelerometer not available on this device');
        return { success: false, error: 'Accelerometer not available' };
      }

      // Set update interval to 100ms (10 updates per second)
      Accelerometer.setUpdateInterval(100);

      this.subscription = Accelerometer.addListener((data) => {
        this._handleAccelerometerData(data);
      });

      this.isListening = true;
      console.log('[Shake] Started listening for shake gestures');
      return { success: true };
    } catch (error) {
      console.error('[Shake] Error starting:', error.message);
      return { success: false, error: error.message };
    }
  }

  stopListening() {
    if (!this.isListening) return { success: true };

    if (this.subscription) {
      this.subscription.remove();
      this.subscription = null;
    }

    if (this.resetTimer) {
      clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }

    this.isListening = false;
    this.shakeCount = 0;
    this.lastShakeTime = 0;
    this.onShakeDetected = null;

    console.log('[Shake] Stopped listening');
    return { success: true };
  }

  _handleAccelerometerData({ x, y, z }) {
    // Calculate total acceleration (magnitude of acceleration vector)
    const totalAcceleration = Math.sqrt(x * x + y * y + z * z);
    
    // Subtract gravity (1g = 9.81 m/s²) to get movement acceleration
    const accelerationWithoutGravity = Math.abs(totalAcceleration - 1);

    // Check if shake threshold exceeded
    if (accelerationWithoutGravity > SHAKE_THRESHOLD) {
      const now = Date.now();
      
      // Reset count if too much time passed since last shake
      if (now - this.lastShakeTime > SHAKE_WINDOW_MS) {
        this.shakeCount = 0;
      }

      this.shakeCount++;
      this.lastShakeTime = now;

      console.log(`[Shake] Detected ${this.shakeCount}/${SHAKE_COUNT_THRESHOLD} shakes`);

      // Check if enough shakes detected within time window
      if (this.shakeCount >= SHAKE_COUNT_THRESHOLD) {
        console.log('[Shake] ✅ SHAKE PATTERN MATCHED - Triggering SOS');
        this.shakeCount = 0;
        if (this.onShakeDetected) {
          this.onShakeDetected();
        }
      }

      // Auto-reset shake count after time window
      if (this.resetTimer) clearTimeout(this.resetTimer);
      this.resetTimer = setTimeout(() => {
        if (this.shakeCount < SHAKE_COUNT_THRESHOLD) {
          console.log('[Shake] Time window expired - reset count');
          this.shakeCount = 0;
        }
      }, SHAKE_WINDOW_MS);
    }
  }

  getStatus() {
    return {
      isListening: this.isListening,
      threshold: SHAKE_THRESHOLD,
      shakesNeeded: SHAKE_COUNT_THRESHOLD,
      windowMs: SHAKE_WINDOW_MS,
    };
  }
}

export const shakeService = new ShakeService();
