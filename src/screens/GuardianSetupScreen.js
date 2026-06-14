// Guardian Setup Screen - Link parent/guardian accounts
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity
} from 'react-native';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { useAuth } from '../contexts/AuthContext';
import { 
  linkGuardian, 
  getGuardians, 
  removeGuardian 
} from '../services/guardianService';

export const GuardianSetupScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [guardianEmail, setGuardianEmail] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [guardians, setGuardians] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadGuardians();
  }, []);

  const loadGuardians = async () => {
    const result = await getGuardians(user.uid);
    if (result.success) {
      setGuardians(result.data);
    }
  };

  const handleAddGuardian = async () => {
    if (!guardianEmail.trim() || !guardianName.trim()) {
      Alert.alert('Error', 'Please enter both name and email');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(guardianEmail)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    setLoading(true);
    const result = await linkGuardian(user.uid, guardianEmail.trim(), guardianName.trim());
    setLoading(false);

    if (result.success) {
      Alert.alert('Success', 'Guardian linked successfully');
      setGuardianEmail('');
      setGuardianName('');
      loadGuardians();
    } else {
      Alert.alert('Error', result.error);
    }
  };

  const handleRemoveGuardian = (guardian) => {
    Alert.alert(
      'Remove Guardian',
      `Remove ${guardian.guardianName}? They will no longer receive emergency alerts.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            const result = await removeGuardian(guardian.id);
            if (result.success) {
              loadGuardians();
            } else {
              Alert.alert('Error', result.error);
            }
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <Card accent="blue" elevation={2} style={styles.headerCard}>
          <Text style={styles.headerIcon}>👨‍👩‍👧‍👦</Text>
          <Text style={styles.headerTitle}>Guardian Setup</Text>
          <Text style={styles.headerDesc}>
            Link parent or guardian accounts to receive instant emergency alerts
          </Text>
        </Card>

        {/* Add Guardian Form */}
        <Card style={styles.formCard}>
          <Text style={styles.sectionTitle}>Add New Guardian</Text>
          
          <Input
            label="Guardian Name"
            value={guardianName}
            onChangeText={setGuardianName}
            placeholder="e.g., Mom, Dad, Sarah"
            style={styles.input}
          />

          <Input
            label="Guardian Email"
            value={guardianEmail}
            onChangeText={setGuardianEmail}
            placeholder="guardian@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />

          <Button
            title={loading ? 'Adding...' : 'Add Guardian'}
            onPress={handleAddGuardian}
            disabled={loading}
            variant="primary"
            style={styles.addButton}
          />

          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              ℹ️ Guardian must have Raksha AI app installed with the same email address
            </Text>
          </View>
        </Card>

        {/* Current Guardians */}
        <Text style={styles.listTitle}>Linked Guardians ({guardians.length})</Text>

        {guardians.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyText}>No guardians linked yet</Text>
            <Text style={styles.emptySubtext}>
              Add a guardian above to enable real-time emergency alerts
            </Text>
          </Card>
        ) : (
          guardians.map((guardian) => (
            <Card key={guardian.id} elevation={1} style={styles.guardianCard}>
              <View style={styles.guardianInfo}>
                <Text style={styles.guardianName}>{guardian.guardianName}</Text>
                <Text style={styles.guardianEmail}>{guardian.guardianEmail}</Text>
                <Text style={styles.guardianDate}>
                  Linked: {new Date(guardian.linkedAt).toLocaleDateString()}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => handleRemoveGuardian(guardian)}
                style={styles.removeButton}
              >
                <Text style={styles.removeText}>Remove</Text>
              </TouchableOpacity>
            </Card>
          ))
        )}

        {/* How It Works */}
        <Card accent="purple" elevation={1} style={styles.howItWorksCard}>
          <Text style={styles.howItWorksTitle}>How It Works</Text>
          <View style={styles.step}>
            <Text style={styles.stepNumber}>1</Text>
            <Text style={styles.stepText}>
              Add guardian's email address above
            </Text>
          </View>
          <View style={styles.step}>
            <Text style={styles.stepNumber}>2</Text>
            <Text style={styles.stepText}>
              Guardian installs Raksha AI and logs in with same email
            </Text>
          </View>
          <View style={styles.step}>
            <Text style={styles.stepNumber}>3</Text>
            <Text style={styles.stepText}>
              When you trigger SOS, guardian's app instantly shows full-screen alert with loud sound
            </Text>
          </View>
          <View style={styles.step}>
            <Text style={styles.stepNumber}>4</Text>
            <Text style={styles.stepText}>
              Guardian sees your live location and can take action
            </Text>
          </View>
        </Card>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  content: {
    padding: 20,
  },
  headerCard: {
    alignItems: 'center',
    marginBottom: 20,
  },
  headerIcon: {
    fontSize: 64,
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  headerDesc: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  formCard: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  input: {
    marginBottom: 12,
  },
  addButton: {
    marginTop: 8,
  },
  infoBox: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  infoText: {
    fontSize: 12,
    color: '#1E40AF',
    lineHeight: 18,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  emptyCard: {
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#9CA3AF',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#D1D5DB',
    textAlign: 'center',
  },
  guardianCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  guardianInfo: {
    flex: 1,
  },
  guardianName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  guardianEmail: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  guardianDate: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  removeButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  removeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#DC2626',
  },
  howItWorksCard: {
    marginTop: 20,
  },
  howItWorksTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#8B5CF6',
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 28,
    marginRight: 12,
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    paddingTop: 4,
  },
});
