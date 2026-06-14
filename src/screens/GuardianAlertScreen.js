// Guardian Alert Screen - Full-screen emergency notification
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Linking,
  Alert,
  Vibration
} from 'react-native';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Button } from '../components/Button';
import { 
  acknowledgeEmergency, 
  stopAlarmSound,
  subscribeToEmergencyUpdates 
} from '../services/guardianService';

export const GuardianAlertScreen = ({ route, navigation }) => {
  const { emergency, guardianEmail } = route.params;
  const [location, setLocation] = useState(emergency.startLocation);
  const [acknowledged, setAcknowledged] = useState(false);
  const [userDetails, setUserDetails] = useState(null);
  const pulseAnim = new Animated.Value(1);

  useEffect(() => {
    // Fetch user details
    const fetchUserDetails = async () => {
      try {
        const userDoc = await getDoc(doc(db, 'users', emergency.userId));
        if (userDoc.exists()) {
          setUserDetails(userDoc.data());
        }
      } catch (error) {
        console.error('[GuardianAlert] Error fetching user details:', error);
      }
    };
    
    fetchUserDetails();
    // Vibrate continuously
    const vibrationPattern = [0, 500, 500];
    Vibration.vibrate(vibrationPattern, true);

    // Pulse animation
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    // Subscribe to location updates
    const unsubscribe = subscribeToEmergencyUpdates(emergency.id, (update) => {
      console.log('[GuardianAlert] Location update:', update);
      setLocation({
        latitude: update.latitude,
        longitude: update.longitude,
        accuracy: update.accuracy
      });
    });

    return () => {
      Vibration.cancel();
      pulse.stop();
      stopAlarmSound();
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const handleAcknowledge = async () => {
    await acknowledgeEmergency(emergency.id, guardianEmail);
    await stopAlarmSound();
    Vibration.cancel();
    setAcknowledged(true);
  };

  const handleOpenMaps = () => {
    const url = `https://maps.google.com/?q=${location.latitude},${location.longitude}`;
    Linking.openURL(url);
  };

  const handleCallPolice = () => {
    Alert.alert(
      'Call Emergency Services',
      'Call 911 or local emergency number?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call', onPress: () => Linking.openURL('tel:911') }
      ]
    );
  };

  const handleDismiss = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      {/* Animated Alert Icon */}
      <Animated.View style={[styles.iconContainer, { transform: [{ scale: pulseAnim }] }]}>
        <Text style={styles.icon}>🚨</Text>
      </Animated.View>

      {/* Emergency Title */}
      <Text style={styles.title}>EMERGENCY ALERT</Text>
      <Text style={styles.subtitle}>
        {userDetails?.name || emergency.userName || 'Someone'} needs help!
      </Text>

      {/* User Details Card */}
      {userDetails && (
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Contact Details</Text>
          {userDetails.name && (
            <Text style={styles.infoValue}>👤 {userDetails.name}</Text>
          )}
          {userDetails.email && (
            <Text style={styles.infoValueSmall}>📧 {userDetails.email}</Text>
          )}
          {userDetails.phone && (
            <Text style={styles.infoValueSmall}>📱 {userDetails.phone}</Text>
          )}
        </View>
      )}

      {/* Trigger Type */}
      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Trigger Type</Text>
        <Text style={styles.infoValue}>{emergency.triggerType}</Text>
      </View>

      {/* Location */}
      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Last Known Location</Text>
        <Text style={styles.infoValue}>
          {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
        </Text>
        <Text style={styles.accuracy}>
          Accuracy: ±{location.accuracy?.toFixed(0) || 0}m
        </Text>
      </View>

      {/* Time */}
      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Started</Text>
        <Text style={styles.infoValue}>
          {new Date(emergency.startTime).toLocaleTimeString()}
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        {!acknowledged && (
          <Button
            title="I'M RESPONDING"
            onPress={handleAcknowledge}
            variant="primary"
            size="large"
            style={styles.button}
          />
        )}
        
        <Button
          title="OPEN IN MAPS"
          onPress={handleOpenMaps}
          variant="secondary"
          size="large"
          style={styles.button}
        />

        <Button
          title="CALL POLICE"
          onPress={handleCallPolice}
          variant="danger"
          size="large"
          style={styles.button}
        />

        {acknowledged && (
          <Button
            title="Dismiss"
            onPress={handleDismiss}
            variant="ghost"
            size="medium"
            style={styles.button}
          />
        )}
      </View>

      {/* Status */}
      {acknowledged && (
        <View style={styles.statusCard}>
          <Text style={styles.statusText}>✅ You acknowledged this emergency</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#DC2626',
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 24,
  },
  icon: {
    fontSize: 100,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 24,
  },
  infoCard: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    opacity: 0.8,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  infoValueSmall: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 4,
  },
  accuracy: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.7,
    marginTop: 4,
  },
  actions: {
    width: '100%',
    marginTop: 20,
  },
  button: {
    marginBottom: 12,
  },
  statusCard: {
    marginTop: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 8,
    padding: 16,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#059669',
    textAlign: 'center',
  },
});
