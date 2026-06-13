// Home Dashboard Screen - Main SOS Interface
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Animated
} from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../contexts/AuthContext';
import { useEmergency } from '../contexts/EmergencyContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { requestLocationPermissions } from '../services/locationService';
import { requestNotificationPermissions } from '../services/notificationService';
import { volumeButtonDetector } from '../services/volumeService';
import { speechRecognitionService } from '../services/speechService';
import { guardService } from '../services/guardService';
import { spacing, fontSize, fontWeight, borderRadius } from '../constants/theme';

// Pattern the user needs to press: UP → UP → DOWN
const SOS_PATTERN = ['UP', 'UP', 'DOWN'];

export const HomeScreen = ({ navigation }) => {
  const { theme } = useTheme();
  const { user, userProfile } = useAuth();
  const { isEmergencyActive, activateSOS, deactivateSOS, currentLocation } = useEmergency();
  
  const [volumeListening, setVolumeListening] = useState(false);
  const [volumeHardware, setVolumeHardware] = useState(false);
  const [speechListening, setSpeechListening] = useState(false);
  const [lastHeard, setLastHeard] = useState('');
  const [volumePattern, setVolumePattern] = useState([]);
  const [guardActive, setGuardActive] = useState(false);
  const [guardStatus, setGuardStatus] = useState('');
  const [pulseAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    initializePermissions();
    
    // Cleanup on unmount
    return () => {
      volumeButtonDetector.stopListening();
      speechRecognitionService.stopListening();
    };
  }, []);

  // Pulse animation for SOS button
  useEffect(() => {
    if (isEmergencyActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isEmergencyActive]);

  const initializePermissions = async () => {
    await requestLocationPermissions();
    await requestNotificationPermissions();
  };

  const handleSOSPress = async () => {
    if (isEmergencyActive) {
      Alert.alert(
        'End Emergency',
        'Are you sure you want to end the emergency?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'End',
            style: 'destructive',
            onPress: async () => {
              await deactivateSOS();
            }
          }
        ]
      );
    } else {
      Alert.alert(
        'Activate SOS',
        'This will notify all your emergency contacts. Continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Activate',
            style: 'destructive',
            onPress: async () => {
              const result = await activateSOS(user.uid, 'manual');
              if (!result.success) {
                Alert.alert('Error', result.error);
              }
            }
          }
        ]
      );
    }
  };

  const toggleGuardMode = async () => {
    if (guardActive) {
      // Stop guard mode and reset all UI state
      await guardService.stop();
      setGuardActive(false);
      setGuardStatus('');
      setVolumeListening(false);
      setVolumePattern([]);
      setSpeechListening(false);
      setLastHeard('');
    } else {
      const codeWord = userProfile?.emergencyCodeWord || 'help me';
      setGuardStatus('Starting...');

      const result = await guardService.start(
        user.uid,
        codeWord,
        (triggerType) => {
          Alert.alert('🚨 SOS Triggered', `Emergency activated by: ${triggerType}`);
        },
        (status, detail) => {
          setGuardStatus(detail || (status === 'active' ? 'Monitoring...' : ''));
          if (status === 'sos') {
            setGuardStatus(`🚨 SOS fired: ${detail}`);
          }
        }
      );

      if (result.success) {
        setGuardActive(true);
        setGuardStatus('Monitoring...');
        // Reflect that volume + voice are now active inside Guard Mode
        setVolumeListening(true);
        setVolumeHardware(guardService._volumeHardware || false);
        setSpeechListening(true);
        Alert.alert(
          '🛡 Guard Mode Active',
          'All detection is running in the background.\n\nPress Home — protection continues.\n\nVolume: Up→Up→Down\nVoice: Speak any emergency word',
          [{ text: 'OK' }]
        );
      } else {
        setGuardStatus('');
        Alert.alert('Error', result.error || 'Failed to start Guard Mode');
      }
    }
  };

  const toggleVolumeDetection = () => {
    if (guardActive) return; // Guard Mode controls volume detection
    if (volumeListening) {
      volumeButtonDetector.offPress();
      volumeButtonDetector.stopListening();
      setVolumeListening(false);
      setVolumePattern([]);
    } else {
      volumeButtonDetector.onPress((pattern) => setVolumePattern([...pattern]));
      volumeButtonDetector.startListening(async () => {
        setVolumePattern([]);
        Alert.alert('🚨 Volume SOS Detected', 'Activating emergency mode...');
        await activateSOS(user.uid, 'volume');
      }).then((result) => {
        setVolumeHardware(result.hardwareDetection);
        if (!result.hardwareDetection) {
          Alert.alert(
            '⚠️ Simulation Mode',
            'Hardware volume buttons need a Dev Build.\nUse the ▲/▼ on-screen buttons to test.',
            [{ text: 'OK' }]
          );
        }
      });
      setVolumeListening(true);
    }
  };

  // Called by the on-screen ▲/▼ test buttons — primary input path in Expo Go
  const handleManualVolumePress = (direction) => {
    if (!volumeListening) return;
    // Pattern state is updated via the onPress callback registered above
    volumeButtonDetector.simulateButtonPress(direction);
  };

  const toggleSpeechDetection = () => {
    if (guardActive) return; // Guard Mode controls voice detection
    if (speechListening) {
      speechRecognitionService.stopListening();
      setSpeechListening(false);
      setLastHeard('');
    } else {
      const codeWord = userProfile?.emergencyCodeWord || 'help me';
      setLastHeard('');
      speechRecognitionService.onTranscript((text) => setLastHeard(text));
      speechRecognitionService.startListening(codeWord, async () => {
        setSpeechListening(false);
        setLastHeard('');
        Alert.alert('🎤 Emergency Word Detected!', 'Activating emergency mode...');
        await activateSOS(user.uid, 'codeword');
      });
      setSpeechListening(true);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.greeting, { color: theme.text }]}>
          Hello, {user?.displayName || 'User'}
        </Text>
        <Text style={[styles.subgreeting, { color: theme.textSecondary }]}>
          {isEmergencyActive ? '🚨 Emergency Active' : 'Stay Safe'}
        </Text>
      </View>

      {/* SOS Button */}
      <View style={styles.sosContainer}>
        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <TouchableOpacity
            style={[
              styles.sosButton,
              {
                backgroundColor: isEmergencyActive ? theme.danger : theme.primary,
                ...theme.shadow,
              }
            ]}
            onPress={handleSOSPress}
            activeOpacity={0.8}
          >
            <Text style={styles.sosEmoji}>{isEmergencyActive ? '🛑' : '🚨'}</Text>
            <Text style={styles.sosText}>
              {isEmergencyActive ? 'END EMERGENCY' : 'SOS'}
            </Text>
            {isEmergencyActive && (
              <Text style={styles.sosSubtext}>Tap to end</Text>
            )}
          </TouchableOpacity>
        </Animated.View>

        {isEmergencyActive && (
          <Card style={styles.activeCard}>
            <Text style={[styles.activeTitle, { color: theme.danger }]}>
              🚨 Emergency Active
            </Text>
            <Text style={[styles.activeText, { color: theme.text }]}>
              • Emergency contacts notified
            </Text>
            <Text style={[styles.activeText, { color: theme.text }]}>
              • Location tracking active
            </Text>
            <Text style={[styles.activeText, { color: theme.text }]}>
              • Audio recording in progress
            </Text>
            {currentLocation && (
              <Text style={[styles.activeText, { color: theme.textSecondary }]}>
                📍 {currentLocation.latitude.toFixed(4)}, {currentLocation.longitude.toFixed(4)}
              </Text>
            )}
          </Card>
        )}
      </View>

      {/* Quick Access Cards */}
      <View style={styles.quickAccess}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Detection Methods
        </Text>

        {/* Guard Mode Card */}
        <Card style={[
          styles.featureCard,
          guardActive && { borderWidth: 2, borderColor: theme.danger }
        ]}>
          <View style={styles.featureHeader}>
            <Text style={[styles.featureTitle, { color: theme.text }]}>
              🛡 Guard Mode
            </Text>
            <View style={[
              styles.statusBadge,
              { backgroundColor: guardActive ? theme.danger : theme.textLight }
            ]}>
              <Text style={styles.statusText}>
                {guardActive ? '● Active' : 'Off'}
              </Text>
            </View>
          </View>
          <Text style={[styles.featureDescription, { color: theme.textSecondary }]}>
            Runs all detection in the background — even when screen is locked
          </Text>
          {guardActive && (
            <Text style={[styles.featureDescription, { color: theme.success }]}>
              ✅ Monitoring: volume · voice · location
            </Text>
          )}
          {guardActive && guardStatus ? (
            <Text style={[styles.featureDescription, { color: theme.secondary }]}>
              {guardStatus}
            </Text>
          ) : null}
          <Button
            title={guardActive ? 'Deactivate Guard Mode' : 'Activate Guard Mode'}
            onPress={toggleGuardMode}
            variant={guardActive ? 'danger' : 'primary'}
            size="small"
            style={styles.featureButton}
          />
        </Card>

        <Card style={styles.featureCard}>
          <View style={styles.featureHeader}>
            <Text style={[styles.featureTitle, { color: theme.text }]}>
              🔊 Volume Button SOS
            </Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: volumeListening
                    ? (volumeHardware ? theme.success : theme.warning)
                    : theme.textLight }
              ]}
            >
              <Text style={styles.statusText}>
                {!volumeListening ? 'Inactive' : volumeHardware ? '🔊 Hardware' : '🖥 Simulation'}
              </Text>
            </View>
          </View>

          <Text style={[styles.featureDescription, { color: theme.textSecondary }]}>
            Pattern: Vol Up → Vol Up → Vol Down
          </Text>

          {/* Pattern progress indicator */}
          {volumeListening && (
            <View style={styles.patternRow}>
              {SOS_PATTERN.map((step, i) => {
                const pressed = volumePattern[i];
                const isMatch = pressed === step;
                return (
                  <View
                    key={i}
                    style={[
                      styles.patternDot,
                      {
                        backgroundColor: pressed
                          ? (isMatch ? theme.success : theme.danger)
                          : theme.border,
                      },
                    ]}
                  >
                    <Text style={styles.patternDotText}>
                      {pressed ? (step === 'UP' ? '▲' : '▼') : (step === 'UP' ? '▲' : '▼')}
                    </Text>
                  </View>
                );
              })}
              <Text style={[styles.patternHint, { color: theme.textSecondary }]}>
                {volumePattern.length === 0 ? 'Press physical buttons or test below' : `${volumePattern.length}/${SOS_PATTERN.length}`}
              </Text>
            </View>
          )}

          {/* Manual test buttons — always visible when listening */}
          {volumeListening && (
            <View style={styles.testButtonRow}>
              <TouchableOpacity
                style={[styles.testBtn, { backgroundColor: theme.secondary }]}
                onPress={() => handleManualVolumePress('UP')}
              >
                <Text style={styles.testBtnText}>▲ VOL UP</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.testBtn, { backgroundColor: theme.warning }]}
                onPress={() => handleManualVolumePress('DOWN')}
              >
                <Text style={styles.testBtnText}>▼ VOL DOWN</Text>
              </TouchableOpacity>
            </View>
          )}

          {guardActive ? (
            <Text style={[styles.featureDescription, { color: theme.textLight }]}>
              Managed by Guard Mode
            </Text>
          ) : (
            <Button
              title={volumeListening ? 'Stop Listening' : 'Start Listening'}
              onPress={toggleVolumeDetection}
              variant={volumeListening ? 'danger' : 'secondary'}
              size="small"
              style={styles.featureButton}
            />
          )}
        </Card>

        <Card style={styles.featureCard}>
          <View style={styles.featureHeader}>
            <Text style={[styles.featureTitle, { color: theme.text }]}>
              🎤 Voice Code Word
            </Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: speechListening ? theme.success : theme.textLight }
              ]}
            >
              <Text style={styles.statusText}>
                {speechListening ? '🔴 Recording' : 'Inactive'}
              </Text>
            </View>
          </View>
          <Text style={[styles.featureDescription, { color: theme.textSecondary }]}>
            Code: "{userProfile?.emergencyCodeWord || 'help me'}"
          </Text>
          <Text style={[styles.featureDescription, { color: theme.textSecondary }]}>
            Languages: English, Hindi, Tamil, Telugu + more
          </Text>
          {speechListening && lastHeard ? (
            <Text style={[styles.featureDescription, { color: theme.secondary }]}>
              🗣 Heard: "{lastHeard}"
            </Text>
          ) : null}
          {speechListening && !lastHeard ? (
            <Text style={[styles.featureDescription, { color: theme.textLight }]}>
              🎙 Listening... speak the code word
            </Text>
          ) : null}
          {guardActive ? (
            <Text style={[styles.featureDescription, { color: theme.textLight }]}>
              Managed by Guard Mode
            </Text>
          ) : (
            <Button
              title={speechListening ? 'Stop Listening' : 'Start Listening'}
              onPress={toggleSpeechDetection}
              variant={speechListening ? 'danger' : 'secondary'}
              size="small"
              style={styles.featureButton}
            />
          )}
        </Card>

        <Card
          style={styles.featureCard}
          onPress={() => navigation.navigate('Contacts')}
        >
          <Text style={[styles.featureTitle, { color: theme.text }]}>
            👥 Emergency Contacts
          </Text>
          <Text style={[styles.featureDescription, { color: theme.textSecondary }]}>
            Manage your trusted contacts
          </Text>
        </Card>

        <Card
          style={styles.featureCard}
          onPress={() => navigation.navigate('History')}
        >
          <Text style={[styles.featureTitle, { color: theme.text }]}>
            📜 Emergency History
          </Text>
          <Text style={[styles.featureDescription, { color: theme.textSecondary }]}>
            View past emergency events
          </Text>
        </Card>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
  },
  header: {
    marginBottom: spacing.xl,
  },
  greeting: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
  },
  subgreeting: {
    fontSize: fontSize.md,
    marginTop: spacing.xs,
  },
  sosContainer: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  sosButton: {
    width: 200,
    height: 200,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sosEmoji: {
    fontSize: 60,
    marginBottom: spacing.sm,
  },
  sosText: {
    color: '#FFFFFF',
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
  sosSubtext: {
    color: '#FFFFFF',
    fontSize: fontSize.sm,
    marginTop: spacing.xs,
    opacity: 0.9,
  },
  activeCard: {
    marginTop: spacing.lg,
    width: '100%',
  },
  activeTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.sm,
  },
  activeText: {
    fontSize: fontSize.sm,
    marginVertical: spacing.xs / 2,
  },
  quickAccess: {
    marginTop: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.md,
  },
  featureCard: {
    marginBottom: spacing.md,
  },
  featureHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  featureTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  featureDescription: {
    fontSize: fontSize.sm,
    marginBottom: spacing.sm,
  },
  featureButton: {
    marginTop: spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: borderRadius.full,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
  },
  patternRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  patternDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  patternDotText: {
    color: '#FFFFFF',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
  },
  patternHint: {
    fontSize: fontSize.xs,
    marginLeft: spacing.xs,
    flex: 1,
  },
  testButtonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  testBtn: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  testBtnText: {
    color: '#FFFFFF',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
})
