// Speech Recognition Service — Sarvam AI REST API
//
// Flow: Record 2s → POST to Sarvam → check transcript → repeat
// Simple, reliable, no WebSocket connection issues.

import { Audio } from 'expo-av';

const SARVAM_API_URL = 'https://api.sarvam.ai/speech-to-text';
const SARVAM_API_KEY = process.env.EXPO_PUBLIC_SARVAM_API_KEY;
const RECORD_DURATION_MS = 2000;

const EMERGENCY_WORDS = [
  // English only
  'help', 'sos', 'save', 'emergency', 'danger', 'alert', 'rescue',
  'unsafe', 'threat', 'attack', 'police', 'ambulance', 'doctor', 'fire',
  'accident', 'kidnap', 'trapped', 'injured', 'hurt', 'bleeding', 'panic',
  'crisis', 'urgent', 'mayday', 'distress', 'warning', 'critical',
  'need help', 'help me', 'save me', 'call police', "i'm unsafe",
  "i'm in danger", 'not safe', 'please help', 'get help',
];

class SpeechRecognitionService {
  constructor() {
    this.isListening        = false;
    this.customCodeWord     = '';
    this.onCodeWordDetected = null;
    this._onTranscript      = null;
    this._stopped           = false;
    this._loopTimer         = null;
    this._activeRecording   = null;
    this._isRecording       = false; // Track recording state
    this._cleanupPromise    = null;  // Track cleanup in progress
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

    // Ensure any previous recording is fully cleaned up
    await this._forceCleanup();

    this.customCodeWord     = codeWord?.toLowerCase().trim() || '';
    this.onCodeWordDetected = callback;
    this.isListening        = true;
    this._stopped           = false;

    console.log(`[Speech] Started — code word: "${this.customCodeWord}"`);
    this._runLoop();
    return { success: true };
  }

  async stopListening() {
    console.log('[Speech] Stopping...');
    this.isListening        = false;
    this._stopped           = true;
    this.onCodeWordDetected = null;
    
    if (this._loopTimer) { 
      clearTimeout(this._loopTimer); 
      this._loopTimer = null; 
    }
    
    // Force cleanup
    await this._forceCleanup();
    
    console.log('[Speech] Stopped');
    return { success: true };
  }

  onTranscript(cb) { this._onTranscript = cb; }

  getListeningStatus() {
    return { isListening: this.isListening, codeWord: this.customCodeWord };
  }

  // ─── Force Cleanup ───────────────────────────────────────────────────────

  async _forceCleanup() {
    // If cleanup is already in progress, wait for it
    if (this._cleanupPromise) {
      try {
        await this._cleanupPromise;
      } catch (e) {
        // Ignore cleanup errors
      }
    }

    // Start new cleanup
    this._cleanupPromise = this._performCleanup();
    
    try {
      await this._cleanupPromise;
    } catch (e) {
      console.warn('[Speech] Cleanup error (ignored):', e.message);
    } finally {
      this._cleanupPromise = null;
    }
  }

  async _performCleanup() {
    if (!this._activeRecording) {
      this._isRecording = false;
      return;
    }

    try {
      // Try to get status to see if recording exists
      const status = await this._activeRecording.getStatusAsync();
      
      if (status.isRecording) {
        await this._activeRecording.stopAndUnloadAsync();
      } else if (status.canRecord || status.isDoneRecording) {
        await this._activeRecording.unloadAsync();
      }
    } catch (error) {
      // Recording might already be disposed, that's fine - no logging needed
    } finally {
      this._activeRecording = null;
      this._isRecording = false;
    }

    // AGGRESSIVE: Give system MORE time to fully release the recording
    await new Promise(resolve => setTimeout(resolve, 250));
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
          await this.stopListening();
          if (cb) cb();
          return;
        }
      }
    } catch (err) {
      // Silently handle errors to prevent console spam
      await this._forceCleanup();
    }

    if (!this._stopped && this.isListening) {
      // AGGRESSIVE: Even longer delay between recordings
      this._loopTimer = setTimeout(() => this._runLoop(), 1200);
    }
  }

  async _recordAndTranscribe() {
    // CRITICAL: Ensure no recording exists before creating new one
    if (this._activeRecording || this._isRecording) {
      console.warn('[Speech] Previous recording still active, cleaning up...');
      await this._forceCleanup();
    }

    // AGGRESSIVE: Wait longer to ensure system has fully released recording
    await new Promise(resolve => setTimeout(resolve, 300));

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS:      true,
        playsInSilentModeIOS:    true,
        staysActiveInBackground: true,
      });
    } catch (error) {
      console.error('[Speech] Audio mode error:', error.message);
      return null;
    }

    let recording;
    try {
      this._isRecording = true;
      console.log('[Speech] 🎤 Creating recording...');
      const result = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.LOW_QUALITY
      );
      recording = result.recording;
      this._activeRecording = recording;
      console.log('[Speech] ✅ Recording created successfully');
    } catch (error) {
      this._isRecording = false;
      this._activeRecording = null;
      console.error('[Speech] ❌ Recording creation FAILED:', error.message);
      // Wait before next attempt
      await new Promise(resolve => setTimeout(resolve, 500));
      return null;
    }

    await new Promise((resolve) => setTimeout(resolve, RECORD_DURATION_MS));

    if (this._stopped) {
      await this._forceCleanup();
      return null;
    }

    let uri;
    try {
      console.log('[Speech] ⏹️  Stopping recording...');
      const status = await recording.getStatusAsync();
      if (status.isRecording) {
        await recording.stopAndUnloadAsync();
      }
      this._activeRecording = null;
      this._isRecording = false;
      uri = recording.getURI();
      console.log('[Speech] ✅ Recording stopped, URI:', uri ? 'obtained' : 'MISSING');
    } catch (error) {
      console.error('[Speech] Stop recording failed:', error.message);
      await this._forceCleanup();
      return null;
    }
    
    if (!uri) {
      console.warn('[Speech] No URI from recording');
      return null;
    }

    // ── Transcribe ───────────────────────────────────────────────────────
    try {
      console.log('[Speech] 📡 Sending to Sarvam API...');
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
      const transcript = data.transcript ?? data.text ?? null;
      console.log('[Speech] 📝 API Response:', transcript || '(empty/null)');
      return transcript;
    } catch (error) {
      console.error('[Speech] Transcription API error:', error.message);
      return null;
    }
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
