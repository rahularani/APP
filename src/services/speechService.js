// Speech Recognition Service — Sarvam AI REST API
//
// Flow: Record 2s → POST to Sarvam → check transcript → repeat
// Simple, reliable, no WebSocket connection issues.

import { Audio } from 'expo-av';

const SARVAM_API_URL = 'https://api.sarvam.ai/speech-to-text';
const SARVAM_API_KEY = process.env.EXPO_PUBLIC_SARVAM_API_KEY;
const RECORD_DURATION_MS = 2000;

const EMERGENCY_WORDS = [
  // English
  'help', 'sos', 'save', 'emergency', 'danger', 'alert', 'rescue',
  'unsafe', 'threat', 'attack', 'police', 'ambulance', 'doctor', 'fire',
  'accident', 'kidnap', 'trapped', 'injured', 'hurt', 'bleeding', 'panic',
  'crisis', 'urgent', 'mayday', 'distress', 'warning', 'critical',
  'need help', 'help me', 'save me', 'call police', "i'm unsafe",
  "i'm in danger", 'not safe', 'please help',
  // Hindi
  'bachao', 'madad', 'raksha', 'mujhe bachao', 'police bulao',
  // Tamil
  'kapadunga', 'kaapathu', 'udhavi', 'amma', 'anna', 'akka',
  // Telugu
  'sahayam', 'kapadandi', 'rakshinchandi', 'help cheyyandi',
  // Kannada
  'sahaya', 'kaapadu',
  // Malayalam
  'raksikkane', 'sahayikku',
  // Bengali
  'sahajjo', 'bipod',
  // Marathi
  'vachva', 'madad kara',
  // Gujarati
  'bachav', 'khatro',
  // Punjabi
  'khatra',
];

class SpeechRecognitionService {
  constructor() {
    this.isListening        = false;
    this.customCodeWord     = '';
    this.onCodeWordDetected = null;
    this._onTranscript      = null;
    this._stopped           = false;
    this._loopTimer         = null;
    this._activeRecording   = null; // guard against leaked Recording objects
  }

  async startListening(codeWord, callback) {
    if (this.isListening) return { success: true };

    const { status } = await Audio.requestPermissionsAsync();
    if (status !== 'granted') {
      console.error('[Speech] Mic permission denied');
      return { success: false, error: 'Microphone permission not granted' };
    }

    if (!SARVAM_API_KEY) {
      console.error('[Speech] EXPO_PUBLIC_SARVAM_API_KEY not set');
      return { success: false, error: 'Sarvam API key not configured' };
    }

    this.customCodeWord     = codeWord?.toLowerCase().trim() || '';
    this.onCodeWordDetected = callback;
    this.isListening        = true;
    this._stopped           = false;

    console.log(`[Speech] Started — code word: "${this.customCodeWord}"`);
    this._runLoop();
    return { success: true };
  }

  stopListening() {
    this.isListening        = false;
    this._stopped           = true;
    this.onCodeWordDetected = null;
    if (this._loopTimer) { clearTimeout(this._loopTimer); this._loopTimer = null; }
    // Clean up any recording that is still open
    if (this._activeRecording) {
      this._activeRecording.stopAndUnloadAsync().catch(() => {});
      this._activeRecording = null;
    }
    console.log('[Speech] Stopped');
    return { success: true };
  }

  onTranscript(cb) { this._onTranscript = cb; }

  getListeningStatus() {
    return { isListening: this.isListening, codeWord: this.customCodeWord };
  }

  // ─── Loop ────────────────────────────────────────────────────────────────

  async _runLoop() {
    if (this._stopped) return;

    try {
      const transcript = await this._recordAndTranscribe();
      if (transcript && this.isListening) {
        console.log(`[Speech] Heard: "${transcript}"`);
        if (this._onTranscript) this._onTranscript(transcript);
        if (this._isEmergency(transcript)) {
          console.log('[Speech] ✅ Emergency word detected!');
          const cb = this.onCodeWordDetected;
          this.stopListening();
          if (cb) cb();
          return;
        }
      }
    } catch (err) {
      console.warn('[Speech] Loop error:', err.message);
      // Clean up a potentially leaked recording before retrying
      if (this._activeRecording) {
        await this._activeRecording.stopAndUnloadAsync().catch(() => {});
        this._activeRecording = null;
      }
    }

    if (!this._stopped && this.isListening) {
      // Back off briefly so we don't spin-loop on repeated errors
      this._loopTimer = setTimeout(() => this._runLoop(), 300);
    }
  }

  async _recordAndTranscribe() {
    // ── Record ───────────────────────────────────────────────────────────
    // Unload any leftover recording from a previous iteration
    if (this._activeRecording) {
      await this._activeRecording.stopAndUnloadAsync().catch(() => {});
      this._activeRecording = null;
    }

    await Audio.setAudioModeAsync({
      allowsRecordingIOS:      true,
      playsInSilentModeIOS:    true,
      staysActiveInBackground: true,
    });

    const { recording } = await Audio.Recording.createAsync(
      Audio.RecordingOptionsPresets.LOW_QUALITY
    );
    this._activeRecording = recording;

    await new Promise((resolve) => setTimeout(resolve, RECORD_DURATION_MS));

    if (this._stopped) {
      await recording.stopAndUnloadAsync().catch(() => {});
      this._activeRecording = null;
      return null;
    }

    await recording.stopAndUnloadAsync();
    this._activeRecording = null;
    const uri = recording.getURI();
    if (!uri) return null;

    // ── Transcribe ───────────────────────────────────────────────────────
    const formData = new FormData();
    formData.append('file', { uri, name: 'audio.3gp', type: 'audio/x-m4a' });
    formData.append('model', 'saaras:v3');
    formData.append('mode', 'transcribe');
    formData.append('language_code', 'unknown');

    const res = await fetch(SARVAM_API_URL, {
      method:  'POST',
      headers: { 'api-subscription-key': SARVAM_API_KEY },
      body:    formData,
    });

    if (!res.ok) {
      const err = await res.text();
      console.warn('[Speech] API error:', res.status, err);
      return null;
    }

    const data = await res.json();
    return data.transcript ?? data.text ?? null;
  }

  _isEmergency(transcript) {
    const t = transcript.toLowerCase().trim();
    if (this.customCodeWord && t.includes(this.customCodeWord)) {
      console.log(`[Speech] Custom word matched: "${this.customCodeWord}"`);
      return true;
    }
    const matched = EMERGENCY_WORDS.find((w) => t.includes(w));
    if (matched) { console.log(`[Speech] Emergency word matched: "${matched}"`); return true; }
    return false;
  }
}

export const speechRecognitionService = new SpeechRecognitionService();
