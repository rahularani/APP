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

    // Start recording
    const { recording: newRecording } = await Audio.Recording.createAsync(
      Audio.RecordingOptionsPresets.HIGH_QUALITY
    );

    recording = newRecording;
    return { success: true };
  } catch (error) {
    console.error('Error starting recording:', error);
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
