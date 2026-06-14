// Guard Mode Service
//
// Uses expo-task-manager + expo-location's foreground service to keep
// the app alive in the background. This is the official Expo approach —
// all packages are maintained and support New Architecture.
//
// How it works:
//   1. Guard Mode reuses locationService's shared background task so only
//      ONE foreground service runs at a time (no conflict on Android).
//   2. This keeps the JS thread alive after the user presses Home.
//   3. Volume detection and voice loop run inside this thread.
//   4. Any trigger fires SOS silently.
//
// Stops when:
//   - User taps "Deactivate Guard Mode"
//   - App is force-killed (swiped from recent apps)

import { AppState } from 'react-native';
import { volumeButtonDetector } from './volumeService';
import { speechRecognitionService } from './speechService';
import { shakeService } from './shakeService';
import {
  getCurrentLocation,
  startLocationTracking,
  stopLocationTracking,
} from './locationService';
import { triggerSOS } from './emergencyService';

class GuardService {
  constructor() {
    this.isActive        = false;
    this._userId         = null;
    this._codeWord       = 'help me';
    this._onSOSTriggered = null;
    this._onStatusChange = null;
    this._appStateSub    = null;
    this._volumeHardware = false;
  }

  // ─── Public API ──────────────────────────────────────────────────────────

  async start(userId, codeWord, onSOSTriggered, onStatusChange) {
    if (this.isActive) return { success: true };

    this._userId         = userId;
    this._codeWord       = codeWord || 'help me';
    this._onSOSTriggered = onSOSTriggered;
    this._onStatusChange = onStatusChange;

    try {
      // Reuse locationService's shared foreground service task — no duplicate service
      console.log('[Guard] Starting location tracking with foreground service...');
      const locResult = await startLocationTracking((loc) => {
        if (this._onStatusChange) {
          this._onStatusChange('active', `📍 ${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)}`);
        }
      });

      // Check if foreground service is actually running
      if (locResult.fallback) {
        console.warn('[Guard] ⚠️ Foreground service unavailable — background operation LIMITED');
        console.warn('[Guard] 💡 Build a development/production APK for full background support');
      } else {
        console.log('[Guard] ✅ Foreground service started — notification should be visible');
      }

      // Start all detectors
      await this._startDetectors();

      // Monitor app state
      this._appStateSub = AppState.addEventListener('change', (state) => {
        if (state === 'active' && this.isActive) {
          console.log('[Guard] App foregrounded — detectors still running');
        } else if (state === 'background' && this.isActive) {
          console.log('[Guard] App backgrounded — detectors should continue running');
        }
      });

      this.isActive = true;
      console.log('[Guard] Guard Mode active ✅');
      if (this._onStatusChange) this._onStatusChange('active', 'Monitoring...');
      return { 
        success: true, 
        foregroundOnly: locResult.fallback,
        message: locResult.fallback 
          ? 'Background limited in Expo Go. Build APK for full support.' 
          : 'Background monitoring active'
      };
    } catch (error) {
      console.error('[Guard] Failed to start:', error.message);
      // Fall back to foreground-only (no persistent notification)
      console.warn('[Guard] Falling back to foreground-only mode');
      await this._startDetectors();
      this.isActive = true;
      if (this._onStatusChange) this._onStatusChange('active', 'Monitoring (foreground only)');
      return { 
        success: true, 
        foregroundOnly: true,
        message: 'Foreground only. Build APK for background support.'
      };
    }
  }

  async stop() {
    if (!this.isActive) return { success: true };

    // Stop all detectors
    volumeButtonDetector.offPress();
    volumeButtonDetector.stopListening();
    speechRecognitionService.stopListening();
    shakeService.stopListening();

    // Stop shared location service
    await stopLocationTracking().catch(() => {});

    // Remove app state listener
    if (this._appStateSub) {
      this._appStateSub.remove();
      this._appStateSub = null;
    }

    this.isActive = false;
    console.log('[Guard] Guard Mode stopped');
    if (this._onStatusChange) this._onStatusChange('inactive');
    return { success: true };
  }

  // ─── Detectors ────────────────────────────────────────────────────────────

  async _startDetectors() {
    const onSOS = async (triggerType) => {
      console.log(`[Guard] 🚨 SOS triggered: ${triggerType}`);
      if (this._onStatusChange) this._onStatusChange('sos', `🚨 SOS: ${triggerType}`);

      try {
        const locResult = await getCurrentLocation();
        const location  = locResult.success
          ? locResult.location
          : { latitude: 0, longitude: 0, accuracy: 0 };

        await triggerSOS(this._userId, location, triggerType);
        if (this._onSOSTriggered) this._onSOSTriggered(triggerType, location);
      } catch (e) {
        console.error('[Guard] SOS error:', e.message);
      }
    };

    // Volume button pattern (works in foreground only)
    volumeButtonDetector.onPress((pattern) => {
      if (this._onStatusChange && pattern.length > 0) {
        this._onStatusChange('active', `🔊 Vol: ${pattern.join('→')}`);
      }
    });
    const volResult = await volumeButtonDetector.startListening(() => onSOS('volume'));
    this._volumeHardware = volResult?.hardwareDetection || false;

    // Voice code word via Sarvam AI (works in foreground only)
    speechRecognitionService.onTranscript((text) => {
      if (this._onStatusChange) this._onStatusChange('active', `🗣 "${text}"`);
    });
    await speechRecognitionService.startListening(
      this._codeWord,
      () => onSOS('codeword')
    );

    // Shake detection (WORKS IN BACKGROUND! ✅)
    await shakeService.startListening(() => onSOS('shake'));

    console.log('[Guard] All detectors running:');
    console.log('  • Volume buttons (foreground only):', this._volumeHardware ? '✅' : '⚠️');
    console.log('  • Voice recognition (foreground only): ✅');
    console.log('  • Shake detection (background): ✅');
  }
}

export const guardService = new GuardService();
