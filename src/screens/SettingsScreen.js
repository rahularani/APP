// Settings Screen
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Switch
} from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../contexts/AuthContext';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { logoutUser } from '../services/authService';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { spacing, fontSize, fontWeight } from '../constants/theme';

export const SettingsScreen = ({ navigation }) => {
  const { theme, themeMode, setTheme } = useTheme();
  const { user, userProfile, setUserProfile } = useAuth();
  
  const [codeWord, setCodeWord] = useState(userProfile?.emergencyCodeWord || '');
  const [locationFrequency, setLocationFrequency] = useState(
    userProfile?.locationFrequency?.toString() || '5'
  );
  const [saving, setSaving] = useState(false);

  const handleSaveSettings = async () => {
    if (!codeWord.trim()) {
      Alert.alert('Error', 'Please enter a code word');
      return;
    }

    const freq = parseInt(locationFrequency);
    if (isNaN(freq) || freq < 1 || freq > 60) {
      Alert.alert('Error', 'Location frequency must be between 1-60 seconds');
      return;
    }

    setSaving(true);

    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        emergencyCodeWord: codeWord.trim(),
        locationFrequency: freq
      });

      setUserProfile({
        ...userProfile,
        emergencyCodeWord: codeWord.trim(),
        locationFrequency: freq
      });

      Alert.alert('Success', 'Settings saved successfully');
    } catch (error) {
      Alert.alert('Error', error.message);
    }

    setSaving(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logoutUser();
          }
        }
      ]
    );
  };

  const handleThemeToggle = (value) => {
    if (value) {
      setTheme('dark');
    } else {
      setTheme('light');
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Settings</Text>
      </View>

      {/* Theme Settings */}
      <Card style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Appearance
        </Text>
        <View style={styles.settingRow}>
          <View>
            <Text style={[styles.settingLabel, { color: theme.text }]}>
              Dark Mode
            </Text>
            <Text style={[styles.settingDescription, { color: theme.textSecondary }]}>
              Enable dark theme
            </Text>
          </View>
          <Switch
            value={themeMode === 'dark'}
            onValueChange={handleThemeToggle}
            trackColor={{ false: theme.textLight, true: theme.primary }}
          />
        </View>
      </Card>

      {/* Emergency Settings */}
      <Card style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Emergency Configuration
        </Text>

        <Input
          label="Emergency Code Word"
          value={codeWord}
          onChangeText={setCodeWord}
          placeholder="e.g., help me, emergency, etc."
          style={styles.input}
        />

        <Input
          label="Location Update Frequency (seconds)"
          value={locationFrequency}
          onChangeText={setLocationFrequency}
          placeholder="5"
          keyboardType="numeric"
          style={styles.input}
        />

        <Button
          title="Save Settings"
          onPress={handleSaveSettings}
          loading={saving}
        />
      </Card>

      {/* Guardian Settings */}
      <Card accent="purple" elevation={2} style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          👨‍👩‍👧‍👦 Guardian Alerts
        </Text>
        <Text style={[styles.settingDescription, { color: theme.textSecondary }]}>
          Link parent/guardian accounts to receive instant emergency alerts with live location tracking
        </Text>
        <Button
          title="Setup Guardians"
          onPress={() => navigation.navigate('GuardianSetup')}
          variant="secondary"
          style={{ marginTop: spacing.md }}
        />
      </Card>

      {/* Account Settings */}
      <Card style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Account
        </Text>

        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>
            Name:
          </Text>
          <Text style={[styles.infoValue, { color: theme.text }]}>
            {user?.displayName || 'Not set'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>
            Email:
          </Text>
          <Text style={[styles.infoValue, { color: theme.text }]}>
            {user?.email}
          </Text>
        </View>

        <Button
          title="Logout"
          onPress={handleLogout}
          variant="danger"
          style={styles.logoutButton}
        />
      </Card>

      {/* App Info */}
      <View style={styles.appInfo}>
        <Text style={[styles.appInfoText, { color: theme.textLight }]}>
          Raksha AI v1.0.0
        </Text>
        <Text style={[styles.appInfoText, { color: theme.textLight }]}>
          Silent Emergency Response System
        </Text>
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
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    textAlign: 'center',
  },
  section: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.md,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  settingLabel: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  settingDescription: {
    fontSize: fontSize.sm,
    marginTop: spacing.xs / 2,
  },
  input: {
    marginBottom: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  infoLabel: {
    fontSize: fontSize.sm,
    width: 80,
  },
  infoValue: {
    fontSize: fontSize.sm,
    flex: 1,
    fontWeight: fontWeight.medium,
  },
  logoutButton: {
    marginTop: spacing.md,
  },
  appInfo: {
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  appInfoText: {
    fontSize: fontSize.xs,
    marginVertical: spacing.xs / 2,
  }
});
