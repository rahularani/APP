// Home Screen — UI matched to HTML reference
import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, Animated, Platform
} from 'react-native';
import Constants from 'expo-constants';
import { useTheme }      from '../hooks/useTheme';
import { useAuth }       from '../contexts/AuthContext';
import { useEmergency }  from '../contexts/EmergencyContext';
import { Card }          from '../components/Card';
import { Button }        from '../components/Button';
import { requestLocationPermissions }    from '../services/locationService';
import { requestNotificationPermissions } from '../services/notificationService';
import { volumeButtonDetector }          from '../services/volumeService';
import { speechRecognitionService }      from '../services/speechService';
import { guardService }                  from '../services/guardService';
import { spacing, fontSize, fontWeight, borderRadius } from '../constants/theme';

const SOS_PATTERN = ['UP', 'UP', 'DOWN'];

export const HomeScreen = ({ navigation }) => {
  const { theme }   = useTheme();
  const { user, userProfile } = useAuth();
  const { isEmergencyActive, activateSOS, deactivateSOS, currentLocation } = useEmergency();

  const [volumeListening, setVolumeListening] = useState(false);
  const [volumeHardware,  setVolumeHardware]  = useState(false);
  const [speechListening, setSpeechListening] = useState(false);
  const [lastHeard,       setLastHeard]       = useState('');
  const [volumePattern,   setVolumePattern]   = useState([]);
  const [guardActive,     setGuardActive]     = useState(false);
  const [guardStatus,     setGuardStatus]     = useState('');
  const [isExpoGo,        setIsExpoGo]        = useState(false);

  // Pulse rings for SOS button
  const ring1 = useRef(new Animated.Value(1)).current;
  const ring2 = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Detect if running in Expo Go
    const appOwnership = Constants.appOwnership;
    const isExpGo = appOwnership === 'expo';
    setIsExpoGo(isExpGo);
    
    if (isExpGo) {
      console.warn('[HomeScreen] ⚠️ Running in Expo Go - Background features limited');
    } else {
      console.log('[HomeScreen] ✅ Running in standalone build - Full background support');
    }
    
    requestLocationPermissions();
    requestNotificationPermissions();
    return () => {
      volumeButtonDetector.stopListening();
      speechRecognitionService.stopListening();
    };
  }, []);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.stagger(400, [
        Animated.sequence([
          Animated.timing(ring1, { toValue: 1.18, duration: 1200, useNativeDriver: true }),
          Animated.timing(ring1, { toValue: 1,    duration: 1200, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(ring2, { toValue: 1.32, duration: 1200, useNativeDriver: true }),
          Animated.timing(ring2, { toValue: 1,    duration: 1200, useNativeDriver: true }),
        ]),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const handleSOSPress = () => {
    if (isEmergencyActive) {
      Alert.alert('End Emergency', 'Are you sure you want to end the emergency?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'End', style: 'destructive', onPress: () => deactivateSOS() },
      ]);
    } else {
      Alert.alert('Activate SOS', 'This will notify all your emergency contacts. Continue?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Activate', style: 'destructive',
          onPress: async () => {
            const result = await activateSOS(user.uid, 'manual');
            if (!result.success) Alert.alert('Error', result.error);
          },
        },
      ]);
    }
  };

  const toggleGuardMode = async () => {
    if (guardActive) {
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
        user.uid, codeWord,
        (triggerType) => Alert.alert('🚨 SOS Triggered', `Emergency activated by: ${triggerType}`),
        (status, detail) => {
          setGuardStatus(detail || (status === 'active' ? 'Monitoring...' : ''));
        }
      );
      if (result.success) {
        setGuardActive(true);
        setGuardStatus('Monitoring...');
        setVolumeListening(true);
        setVolumeHardware(guardService._volumeHardware || false);
        setSpeechListening(true);
        
        if (result.foregroundOnly) {
          // Expo Go or fallback mode
          Alert.alert(
            '⚠️ LIMITED BACKGROUND SUPPORT',
            (isExpoGo 
              ? '🚨 YOU ARE IN EXPO GO\n\n'
              + 'Background features DO NOT work in Expo Go.\n\n'
              + '📱 You MUST build and install an APK:\n'
              + '   eas build --profile development --platform android\n\n'
              + 'Guard Mode will stop when you press Home button.'
              : 'Guard Mode is active but may stop when app is closed.\n\n' +
                '💡 For full background operation, build a development APK.\n\n' +
                'See BACKGROUND_MODE_GUIDE.md for instructions.'),
            [{ text: 'I Understand' }]
          );
        } else {
          // Full background support
          Alert.alert(
            '🛡 Guard Mode Active',
            '✅ FULL BACKGROUND SUPPORT\n\n' +
            '• Notification should be visible in status bar\n' +
            '• Works when screen is off\n' +
            '• Press Home button (don\'t swipe away)\n\n' +
            'Volume: Up→Up→Down\n' +
            'Voice: Works when screen is on',
            [{ text: 'OK' }]
          );
        }
      } else {
        setGuardStatus('');
        Alert.alert('Error', result.error || 'Failed to start Guard Mode');
      }
    }
  };

  const toggleVolumeDetection = () => {
    if (guardActive) return;
    if (volumeListening) {
      volumeButtonDetector.offPress();
      volumeButtonDetector.stopListening();
      setVolumeListening(false);
      setVolumePattern([]);
    } else {
      volumeButtonDetector.onPress((pat) => setVolumePattern([...pat]));
      volumeButtonDetector.startListening(async () => {
        setVolumePattern([]);
        // Immediately activate SOS without confirmation
        await activateSOS(user.uid, 'volume');
      }).then((result) => {
        setVolumeHardware(result.hardwareDetection);
        if (!result.hardwareDetection) {
          Alert.alert('⚠️ Simulation Mode', 'Use the ▲/▼ buttons below to test.', [{ text: 'OK' }]);
        }
      });
      setVolumeListening(true);
    }
  };

  const handleManualVolumePress = (direction) => {
    if (!volumeListening) return;
    volumeButtonDetector.simulateButtonPress(direction);
  };

  const toggleSpeechDetection = () => {
    if (guardActive) return;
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
    <View style={[styles.root, { backgroundColor: theme.background2 }]}>
      {/* Expo Go Warning */}
      {isExpoGo && (
        <View style={[styles.expoWarning, { backgroundColor: '#FFA500', borderBottomColor: '#FF8C00' }]}>
          <Text style={styles.expoWarningText}>
            ⚠️ EXPO GO DETECTED - Background features will NOT work. Build APK for full support.
          </Text>
        </View>
      )}
      
      {/* Guard banner */}
      {guardActive && (
        <View style={[styles.guardBanner, { backgroundColor: `${theme.sos}14`, borderLeftColor: theme.sos }]}>
          <View style={[styles.gdot, { backgroundColor: theme.sos }]} />
          <Text style={[styles.guardBannerText, { color: theme.sos }]}>
            Guard Mode Active — Monitoring in background
          </Text>
        </View>
      )}

      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border2 }]}>
        <Text style={[styles.greeting, { color: theme.text }]}>
          Hello, {user?.displayName || 'User'}
        </Text>
        <Text style={[styles.subgreeting, { color: theme.textSecondary }]}>
          {isEmergencyActive ? '🚨 Emergency Active' : 'Stay Safe'}
        </Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

        {/* ── SOS Button ── */}
        <View style={styles.sosWrap}>
          {/* Outer ring */}
          <Animated.View style={[
            styles.sosRing,
            { borderColor: `${theme.sos}30`, transform: [{ scale: ring2 }] }
          ]} />
          {/* Inner ring */}
          <Animated.View style={[
            styles.sosRingInner,
            { borderColor: `${theme.sos}50`, transform: [{ scale: ring1 }] }
          ]} />

          <TouchableOpacity
            style={[
              styles.sosBtn,
              isEmergencyActive && styles.sosBtnActive,
            ]}
            onPress={handleSOSPress}
            activeOpacity={0.85}
          >
            <Text style={styles.sosLabel}>
              {isEmergencyActive ? 'END' : 'SOS'}
            </Text>
            <Text style={styles.sosSub}>
              {isEmergencyActive ? 'Tap to end' : 'Press to alert'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Active emergency info */}
        {isEmergencyActive && (
          <Card style={{ marginHorizontal: 16, marginBottom: 12 }} accent="red">
            <Text style={[styles.activeTitle, { color: theme.sos }]}>🚨 Emergency Active</Text>
            <Text style={[styles.activeLine, { color: theme.text }]}>• Emergency contacts notified</Text>
            <Text style={[styles.activeLine, { color: theme.text }]}>• Location tracking active</Text>
            <Text style={[styles.activeLine, { color: theme.text }]}>• Audio recording in progress</Text>
            {currentLocation && (
              <Text style={[styles.activeLine, { color: theme.textSecondary }]}>
                📍 {currentLocation.latitude.toFixed(4)}, {currentLocation.longitude.toFixed(4)}
              </Text>
            )}
          </Card>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textLight }]}>DETECTION METHODS</Text>

          {/* Guard Mode */}
          <Card accent="red">
            <View style={styles.cardHeader}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>🛡 Guard Mode</Text>
              <View style={[
                styles.badge,
                { backgroundColor: guardActive ? `${theme.sos}1A` : theme.background3 }
              ]}>
                <Text style={[styles.badgeText, { color: guardActive ? theme.sos : theme.textLight }]}>
                  {guardActive ? '● Active' : 'Off'}
                </Text>
              </View>
            </View>
            <Text style={[styles.cardDesc, { color: theme.textSecondary }]}>
              All detection in background — even when screen is locked
            </Text>
            {guardActive && guardStatus ? (
              <Text style={[styles.cardDesc, { color: theme.success, marginBottom: 0 }]}>
                ✅ {guardStatus}
              </Text>
            ) : null}
            <Button
              title={guardActive ? 'Deactivate Guard Mode' : 'Activate Guard Mode'}
              onPress={toggleGuardMode}
              variant={guardActive ? 'danger' : 'ghost'}
              size="small"
              style={styles.cardBtn}
            />
          </Card>

          {/* Volume SOS */}
          <Card accent="blue">
            <View style={styles.cardHeader}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>🔊 Volume Button SOS</Text>
              <View style={[
                styles.badge,
                { backgroundColor: volumeListening
                    ? (volumeHardware ? `${theme.success}1A` : `${theme.warning}1A`)
                    : theme.background3 }
              ]}>
                <Text style={[styles.badgeText, {
                  color: volumeListening
                    ? (volumeHardware ? theme.success : theme.warning)
                    : theme.textLight
                }]}>
                  {!volumeListening ? 'Inactive' : volumeHardware ? '🔊 Hardware' : '🖥 Sim'}
                </Text>
              </View>
            </View>
            <Text style={[styles.cardDesc, { color: theme.textSecondary }]}>
              Pattern: Vol Up → Vol Up → Vol Down
            </Text>

            {volumeListening && (
              <>
                <View style={styles.patternRow}>
                  {SOS_PATTERN.map((step, i) => {
                    const pressed = volumePattern[i];
                    const match   = pressed === step;
                    return (
                      <View key={i} style={[
                        styles.patDot,
                        {
                          backgroundColor: pressed
                            ? (match ? `${theme.success}33` : `${theme.sos}33`)
                            : theme.background3,
                          borderColor: pressed
                            ? (match ? theme.success : theme.sos)
                            : theme.border,
                        }
                      ]}>
                        <Text style={[styles.patDotText, {
                          color: pressed ? (match ? theme.success : theme.sos) : theme.textLight
                        }]}>
                          {step === 'UP' ? '▲' : '▼'}
                        </Text>
                      </View>
                    );
                  })}
                  <Text style={[styles.patHint, { color: theme.textLight }]}>
                    {volumePattern.length === 0 ? 'Use hardware buttons' : `${volumePattern.length}/3`}
                  </Text>
                </View>
              </>
            )}

            {guardActive ? (
              <Text style={[styles.cardDesc, { color: theme.textLight, marginBottom: 0 }]}>
                Managed by Guard Mode
              </Text>
            ) : (
              <Button
                title={volumeListening ? 'Stop Listening' : 'Start Listening'}
                onPress={toggleVolumeDetection}
                variant={volumeListening ? 'danger' : 'ghost'}
                size="small"
                style={styles.cardBtn}
              />
            )}
          </Card>

          {/* Voice */}
          <Card accent="green">
            <View style={styles.cardHeader}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>🎤 Voice Code Word</Text>
              <View style={[
                styles.badge,
                { backgroundColor: speechListening ? `${theme.success}1A` : theme.background3 }
              ]}>
                <Text style={[styles.badgeText, { color: speechListening ? theme.success : theme.textLight }]}>
                  {speechListening ? '🔴 Recording' : 'Inactive'}
                </Text>
              </View>
            </View>
            <Text style={[styles.cardDesc, { color: theme.textSecondary }]}>
              Code: "{userProfile?.emergencyCodeWord || 'help me'}" · EN, HI, TA, TE + more
            </Text>
            {speechListening && lastHeard ? (
              <Text style={[styles.cardDesc, { color: theme.primary }]}>🗣 Heard: "{lastHeard}"</Text>
            ) : speechListening ? (
              <Text style={[styles.cardDesc, { color: theme.textLight }]}>🎙 Listening...</Text>
            ) : null}

            {guardActive ? (
              <Text style={[styles.cardDesc, { color: theme.textLight, marginBottom: 0 }]}>
                Managed by Guard Mode
              </Text>
            ) : (
              <Button
                title={speechListening ? 'Stop Listening' : 'Start Listening'}
                onPress={toggleSpeechDetection}
                variant={speechListening ? 'danger' : 'ghost'}
                size="small"
                style={styles.cardBtn}
              />
            )}
          </Card>

          {/* Quick nav cards */}
          <Card onPress={() => navigation.navigate('Contacts')}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>👥 Emergency Contacts</Text>
            <Text style={[styles.cardDesc, { color: theme.textSecondary, marginBottom: 0 }]}>
              Manage your trusted contacts
            </Text>
          </Card>

          <Card onPress={() => navigation.navigate('History')}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>📜 Emergency History</Text>
            <Text style={[styles.cardDesc, { color: theme.textSecondary, marginBottom: 0 }]}>
              View past emergency events
            </Text>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root:         { flex: 1 },
  expoWarning: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    alignItems: 'center',
  },
  expoWarningText: {
    color: '#000',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  guardBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingVertical: 10,
    borderLeftWidth: 4,
  },
  gdot: { width: 7, height: 7, borderRadius: 99 },
  guardBannerText: { fontSize: fontSize.sm, fontWeight: fontWeight.semibold, flex: 1 },

  header: {
    paddingHorizontal: 20, paddingTop: 24, paddingBottom: 14,
    borderBottomWidth: 1,
  },
  greeting:    { fontSize: 22, fontWeight: '800', letterSpacing: -0.4 },
  subgreeting: { fontSize: fontSize.sm, marginTop: 3 },

  scroll:   { flex: 1 },
  content:  { paddingBottom: 80 },

  // SOS
  sosWrap: {
    alignItems: 'center', justifyContent: 'center',
    paddingVertical: 28, position: 'relative',
  },
  sosRing: {
    position: 'absolute',
    width: 220, height: 220, borderRadius: 110,
    borderWidth: 1.5,
  },
  sosRingInner: {
    position: 'absolute',
    width: 188, height: 188, borderRadius: 94,
    borderWidth: 1.5,
  },
  sosBtn: {
    width: 148, height: 148, borderRadius: 74,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#E8420A',
    shadowColor: '#E8420A',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.5,
    shadowRadius: 28,
    elevation: 14,
  },
  sosBtnActive: {
    backgroundColor: '#B02D06',
  },
  sosLabel: {
    color: '#fff', fontSize: 30, fontWeight: '900', letterSpacing: 5,
  },
  sosSub: {
    color: 'rgba(255,255,255,0.65)', fontSize: 9,
    fontWeight: '600', letterSpacing: 2, marginTop: 2,
    textTransform: 'uppercase',
  },

  activeTitle: { fontSize: fontSize.lg, fontWeight: fontWeight.bold, marginBottom: spacing.sm },
  activeLine:  { fontSize: fontSize.sm, marginVertical: 2 },

  section:      { paddingHorizontal: 16 },
  sectionTitle: {
    fontSize: fontSize.xs, fontWeight: '700',
    letterSpacing: 2, textTransform: 'uppercase',
    marginBottom: 12, marginTop: 4,
  },

  // Card internals
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  cardTitle:  { fontSize: fontSize.md, fontWeight: fontWeight.semibold, paddingLeft: 8 },
  cardDesc:   { fontSize: fontSize.sm, lineHeight: 20, marginBottom: spacing.sm, paddingLeft: 8 },
  cardBtn:    { marginTop: spacing.sm },

  // Badge
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  badgeText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },

  // Volume pattern
  patternRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.sm, paddingLeft: 8 },
  patDot: {
    width: 38, height: 38, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5,
  },
  patDotText:  { fontSize: fontSize.sm, fontWeight: fontWeight.bold },
  patHint:     { fontSize: fontSize.xs, flex: 1 },

  testRow: { flexDirection: 'row', gap: 8, marginBottom: spacing.sm, paddingLeft: 8 },
  testBtn: {
    flex: 1, paddingVertical: 10,
    borderRadius: borderRadius.md, alignItems: 'center',
  },
  testBtnText: { fontSize: fontSize.sm, fontWeight: fontWeight.bold },
});
