// Volume Button Detection Service

import { NativeModules } from 'react-native';

// Android volume scale: 15 steps → each step = 1/15 ≈ 0.0667
const VOLUME_STEP_THRESHOLD = 0.05;

// Debounce: 200ms is enough to prevent double-fire, short enough to feel responsive
const DEBOUNCE_MS = 200;

const PATTERN_TIMEOUT_MS = 6000;

const isNativeLinked = !!NativeModules.VolumeManager;

let _addVolumeListener  = null;
let _getVolume          = null;
let _showNativeVolumeUI = null;

if (isNativeLinked) {
  try {
    const mod          = require('react-native-volume-manager');
    _addVolumeListener  = mod.addVolumeListener;
    _getVolume          = mod.getVolume;
    _showNativeVolumeUI = mod.showNativeVolumeUI;
    console.log('[Volume] Native module linked ✅ Hardware detection active');
  } catch (e) {
    console.warn('[Volume] Module import failed:', e.message);
  }
} else {
  console.log('[Volume] Native module not linked — simulation mode (use on-screen buttons)');
}

class VolumeButtonDetector {
  constructor() {
    this._pattern           = [];
    this._targetPattern     = ['UP', 'UP', 'DOWN'];
    this._onPatternDetected = null;
    this._onPressCallback   = null;
    this._patternTimer      = null;
    this._subscription      = null;
    this._lastVolume        = null;
    this._lastPressTime     = 0;   // for debounce
    this.isListening        = false;
    this.hardwareActive     = false;
  }

  // ─── Public API ──────────────────────────────────────────────────────────

  async startListening(callback) {
    if (this.isListening) return { success: true };

    this._onPatternDetected = callback;
    this._pattern           = [];
    this._lastVolume        = null;
    this._lastPressTime     = 0;
    this.isListening        = true;
    this.hardwareActive     = false;

    if (isNativeLinked && _addVolumeListener) {
      this.hardwareActive = this._attachNativeListener();
    }

    console.log(
      '[Volume] Listening. Pattern:', this._targetPattern.join(' → '),
      '|', this.hardwareActive ? 'hardware ✅' : 'simulation mode'
    );

    return { success: true, hardwareDetection: this.hardwareActive };
  }

  stopListening() {
    this.isListening    = false;
    this.hardwareActive = false;
    this._pattern       = [];
    this._lastVolume    = null;
    this._lastPressTime = 0;

    if (this._patternTimer) { clearTimeout(this._patternTimer); this._patternTimer = null; }
    if (this._subscription) { this._subscription.remove();      this._subscription = null; }

    if (_showNativeVolumeUI) {
      try { _showNativeVolumeUI({ enabled: true }); } catch (_) {}
    }

    console.log('[Volume] Stopped');
    return { success: true };
  }

  simulateButtonPress(direction) {
    if (!this.isListening) return;
    this._registerPress(direction);
  }

  onPress(cb)  { this._onPressCallback = cb; }
  offPress()   { this._onPressCallback = null; }

  getPatternConfig() {
    return {
      pattern:        this._targetPattern,
      timeout:        PATTERN_TIMEOUT_MS,
      isListening:    this.isListening,
      hardwareActive: this.hardwareActive,
    };
  }

  updatePattern(newPattern) {
    this._targetPattern = newPattern;
    this._pattern       = [];
  }

  // ─── Native listener ─────────────────────────────────────────────────────

  _attachNativeListener() {
    try {
      // Suppress the system volume popup so SOS is invisible
      if (_showNativeVolumeUI) _showNativeVolumeUI({ enabled: false });

      // Seed baseline volume immediately with a mid-range value
      // so the very first button press always registers
      this._lastVolume = 0.5;
      this._lastPressTime = 0;

      // Refine the baseline with the actual current volume
      if (_getVolume) {
        _getVolume()
          .then((result) => {
            this._lastVolume = typeof result === 'object'
              ? (result.volume ?? 0.5)
              : (typeof result === 'number' ? result : 0.5);
            console.log('[Volume] Baseline volume:', this._lastVolume.toFixed(3));
          })
          .catch(() => {});
      }

      this._subscription = _addVolumeListener((event) => {
        if (!this.isListening) return;

        const newVol = typeof event === 'object'
          ? (event.volume ?? event.value ?? null)
          : (typeof event === 'number' ? event : null);

        if (newVol === null || newVol === undefined) return;

        if (this._lastVolume === null) {
          this._lastVolume = newVol;
          return;
        }

        const delta = newVol - this._lastVolume;
        const now   = Date.now();
        const absDelta = Math.abs(delta);

        console.log(
          '[Volume] Event — new:', newVol.toFixed(3),
          'last:', this._lastVolume.toFixed(3),
          'delta:', delta.toFixed(3),
          'timeSinceLast:', now - this._lastPressTime, 'ms'
        );

        // Accept the press if:
        // 1. Delta exceeds threshold (normal press), OR
        // 2. Volume is at ceiling (1.0) or floor (0.0) — direction change is still valid
        const atCeiling = this._lastVolume >= 0.93;
        const atFloor   = this._lastVolume <= 0.07;
        const directionChange = (atCeiling && delta < 0) || (atFloor && delta > 0);

        const shouldAccept = (absDelta >= VOLUME_STEP_THRESHOLD || directionChange)
          && (now - this._lastPressTime >= DEBOUNCE_MS);

        if (shouldAccept) {
          this._lastVolume    = newVol;
          this._lastPressTime = now;
          // Determine direction: if at ceiling going down = DOWN, etc.
          const direction = delta >= 0 ? 'UP' : 'DOWN';
          this._registerPress(direction);
        } else {
          this._lastVolume = newVol;
        }
      });

      return true;
    } catch (e) {
      console.error('[Volume] Attach failed:', e.message);
      return false;
    }
  }

  // ─── Pattern matching ─────────────────────────────────────────────────────

  _registerPress(direction) {
    this._pattern.push(direction);
    console.log('[Volume] >>>',direction, '| buffer:', this._pattern.join(' → '), '| need:', this._targetPattern.join(' → '));

    if (this._onPressCallback) this._onPressCallback([...this._pattern]);

    // Reset pattern window timer
    if (this._patternTimer) clearTimeout(this._patternTimer);
    this._patternTimer = setTimeout(() => {
      if (this._pattern.length > 0) {
        console.log('[Volume] Pattern window expired — reset');
        this._pattern = [];
        if (this._onPressCallback) this._onPressCallback([]);
      }
    }, PATTERN_TIMEOUT_MS);

    // Check for match using sliding window
    if (this._pattern.length >= this._targetPattern.length) {
      const win = this._pattern.slice(-this._targetPattern.length);
      if (win.every((p, i) => p === this._targetPattern[i])) {
        console.log('[Volume] ✅ SOS PATTERN MATCHED');
        clearTimeout(this._patternTimer);
        this._pattern = [];
        if (this._onPressCallback) this._onPressCallback([]);
        if (this._onPatternDetected) this._onPatternDetected();
      } else {
        // Keep last N-1 so overlapping sequences still work
        this._pattern = this._pattern.slice(-(this._targetPattern.length - 1));
        if (this._onPressCallback) this._onPressCallback([...this._pattern]);
      }
    }
  }
}

export const volumeButtonDetector = new VolumeButtonDetector();
