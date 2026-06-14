// Audio Recording Service
import { Audio } from 'expo-av';

let recording = null;

/**
 * Request audio permissions
 */
export const requestAudioPermissions = async () => {
  try {
    const { status } = await Audio.requestPermissionsAsync();
    
    if (status !== 'granted') {
      return { 
        success: false, 
        error: 'Audio permission not granted' 
      };
    }

    return { success: true };
  } catch (error) {
    console.error('Error requesting audio permission:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Start audio recording
 */
export const startRecording = async () => {
  try {
    // Clean up any existing recording first
    if (recording) {
      console.log('[Audio] Cleaning up existing recording...');
      try {
        await recording.stopAndUnloadAsync();
      } catch (e) {
        // Ignore cleanup errors
      }
      recording = null;
      // Wait for cleanup
      await new Promise(resolve => setTimeout(resolve, 300));
    }

    // Request permissions first
    const permissionResult = await requestAudioPermissions();
    if (!permissionResult.success) {
      return permissionResult;
    }

    // Configure audio mode
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
      staysActiveInBackground: true,
    });

    // Wait a bit more before creating recording
    await new Promise(resolve => setTimeout(resolve, 200));

    // Start recording
    const { recording: newRecording } = await Audio.Recording.createAsync(
      Audio.RecordingOptionsPresets.HIGH_QUALITY
    );

    recording = newRecording;
    console.log('[Audio] Recording started successfully');
    return { success: true };
  } catch (error) {
    console.error('Error starting recording:', error.message);
    recording = null;
    return { success: false, error: error.message };
  }
};

/**
 * Stop audio recording and return URI
 */
export const stopRecording = async () => {
  try {
    if (!recording) {
      return { success: false, error: 'No active recording' };
    }

    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    recording = null;

    return { success: true, uri };
  } catch (error) {
    console.error('Error stopping recording:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get recording status
 */
export const isRecording = () => {
  return recording !== null;
};

/**
 * Cancel recording without saving
 */
export const cancelRecording = async () => {
  try {
    if (recording) {
      await recording.stopAndUnloadAsync();
      recording = null;
    }
    return { success: true };
  } catch (error) {
    console.error('Error canceling recording:', error);
    return { success: false, error: error.message };
  }
};
