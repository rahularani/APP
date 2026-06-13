// Emergency Context - Manages SOS state
import React, { createContext, useState, useContext, useCallback } from 'react';
import { triggerSOS, endSOS, updateEmergencyLocation } from '../services/emergencyService';
import { startRecording, stopRecording } from '../services/audioService';
import { uploadAudioRecording } from '../services/emergencyService';
import { getCurrentLocation, startLocationTracking, stopLocationTracking } from '../services/locationService';
import { showLocalNotification } from '../services/notificationService';

const EmergencyContext = createContext({});

export const EmergencyProvider = ({ children }) => {
  const [isEmergencyActive, setIsEmergencyActive] = useState(false);
  const [emergencyId, setEmergencyId] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [isRecording, setIsRecording] = useState(false);

  /**
   * Activate SOS - Main emergency trigger function
   */
  const activateSOS = useCallback(async (userId, triggerType = 'manual') => {
    try {
      console.log(`🚨 Activating SOS - Trigger: ${triggerType}`);

      // Get current location — fall back to zeros so SOS still fires if GPS is slow
      const locationResult = await getCurrentLocation();
      const location = locationResult.success
        ? locationResult.location
        : { latitude: 0, longitude: 0, accuracy: 0 };
      setCurrentLocation(location);

      // Create emergency event and notify contacts
      const sosResult = await triggerSOS(userId, location, triggerType);
      if (!sosResult.success) {
        throw new Error('Failed to trigger SOS');
      }

      const emergId = sosResult.emergencyId;
      setEmergencyId(emergId);
      setIsEmergencyActive(true);

      // Start audio recording
      const recordResult = await startRecording();
      if (recordResult.success) {
        setIsRecording(true);
      }

      // Start location tracking
      await startLocationTracking(async (loc) => {
        setCurrentLocation(loc);
        await updateEmergencyLocation(emergId, loc);
      });

      // Show notification
      await showLocalNotification(
        '🚨 Emergency Active',
        'Your emergency contacts have been notified'
      );

      return { success: true, emergencyId: emergId };
    } catch (error) {
      console.error('Error activating SOS:', error);
      return { success: false, error: error.message };
    }
  }, []);

  /**
   * Deactivate SOS
   */
  const deactivateSOS = useCallback(async () => {
    try {
      console.log('🛑 Deactivating SOS');

      // Stop audio recording
      if (isRecording) {
        const recordResult = await stopRecording();
        if (recordResult.success && recordResult.uri && emergencyId) {
          // Upload recording
          await uploadAudioRecording(emergencyId, recordResult.uri);
        }
        setIsRecording(false);
      }

      // Stop location tracking
      await stopLocationTracking();

      // Mark emergency as resolved
      if (emergencyId) {
        await endSOS(emergencyId);
      }

      // Reset state
      setIsEmergencyActive(false);
      setEmergencyId(null);
      setCurrentLocation(null);

      // Show notification
      await showLocalNotification(
        'Emergency Ended',
        'Emergency mode has been deactivated'
      );

      return { success: true };
    } catch (error) {
      console.error('Error deactivating SOS:', error);
      return { success: false, error: error.message };
    }
  }, [emergencyId, isRecording]);

  const value = {
    isEmergencyActive,
    emergencyId,
    currentLocation,
    isRecording,
    activateSOS,
    deactivateSOS
  };

  return (
    <EmergencyContext.Provider value={value}>
      {children}
    </EmergencyContext.Provider>
  );
};

export const useEmergency = () => {
  const context = useContext(EmergencyContext);
  if (!context) {
    throw new Error('useEmergency must be used within an EmergencyProvider');
  }
  return context;
};
