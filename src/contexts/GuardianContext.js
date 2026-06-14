// Guardian Context - Monitor emergencies in real-time for guardian users
import React, { createContext, useState, useContext, useEffect } from 'react';
import { AppState } from 'react-native';
import { useAuth } from './AuthContext';
import { 
  subscribeToGuardianEmergencies,
  playAlarmSound
} from '../services/guardianService';

const GuardianContext = createContext({});

export const GuardianProvider = ({ children, navigation }) => {
  const { user } = useAuth();
  const [activeEmergencies, setActiveEmergencies] = useState([]);
  const [isMonitoring, setIsMonitoring] = useState(false);

  useEffect(() => {
    if (!user?.email) return;

    console.log('[GuardianContext] Starting emergency monitoring for:', user.email);
    setIsMonitoring(true);

    // Subscribe to emergencies
    const unsubscribe = subscribeToGuardianEmergencies(user.email, async (emergency) => {
      console.log('[GuardianContext] 🚨 NEW EMERGENCY RECEIVED:', emergency);
      
      // Add to active emergencies
      setActiveEmergencies(prev => {
        // Check if already exists
        if (prev.some(e => e.id === emergency.id)) {
          return prev;
        }
        return [...prev, emergency];
      });

      // Play loud alarm
      await playAlarmSound();

      // Navigate to alert screen (only if app is in foreground and navigation is available)
      if (AppState.currentState === 'active' && navigation?.current) {
        navigation.current.navigate('GuardianAlert', {
          emergency,
          guardianEmail: user.email
        });
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
      setIsMonitoring(false);
    };
  }, [user?.email, navigation]);

  const removeEmergency = (emergencyId) => {
    setActiveEmergencies(prev => prev.filter(e => e.id !== emergencyId));
  };

  const value = {
    activeEmergencies,
    isMonitoring,
    removeEmergency
  };

  return (
    <GuardianContext.Provider value={value}>
      {children}
    </GuardianContext.Provider>
  );
};

export const useGuardian = () => {
  const context = useContext(GuardianContext);
  if (!context) {
    throw new Error('useGuardian must be used within a GuardianProvider');
  }
  return context;
};
