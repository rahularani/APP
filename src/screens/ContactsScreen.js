// Emergency Contacts Screen
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../contexts/AuthContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { LoadingScreen } from '../components/LoadingScreen';
import {
  getEmergencyContacts,
  deleteEmergencyContact
} from '../services/contactService';
import { spacing, fontSize, fontWeight } from '../constants/theme';

export const ContactsScreen = ({ navigation }) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      const load = async () => {
        const result = await getEmergencyContacts(user.uid);
        if (!mounted) return;
        if (result.success) {
          setContacts(result.data);
        } else {
          Alert.alert('Error', result.error);
        }
        setLoading(false);
        setRefreshing(false);
      };
      load();
      return () => { mounted = false; };
    }, [])
  );

  const loadContacts = async () => {
    const result = await getEmergencyContacts(user.uid);
    if (result.success) {
      setContacts(result.data);
    } else {
      Alert.alert('Error', result.error);
    }
    setLoading(false);
    setRefreshing(false);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadContacts();
  };

  const handleDeleteContact = (contactId, contactName) => {
    Alert.alert(
      'Delete Contact',
      `Are you sure you want to remove ${contactName} from your emergency contacts?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteEmergencyContact(contactId);
            if (result.success) {
              loadContacts();
            } else {
              Alert.alert('Error', result.error);
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return <LoadingScreen message="Loading contacts..." />;
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>
            Emergency Contacts
          </Text>
          <Text style={[styles.description, { color: theme.textSecondary }]}>
            These contacts will be notified during an emergency
          </Text>
        </View>

        {contacts.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No emergency contacts added yet.
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.textLight }]}>
              Add trusted contacts who should be notified in case of emergency.
            </Text>
          </Card>
        ) : (
          contacts.map((contact) => (
            <Card key={contact.id} style={styles.contactCard}>
              <View style={styles.contactHeader}>
                <View style={styles.contactAvatar}>
                  <Text style={styles.avatarText}>
                    {contact.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.contactInfo}>
                  <Text style={[styles.contactName, { color: theme.text }]}>
                    {contact.name}
                  </Text>
                  <Text style={[styles.contactRelation, { color: theme.textSecondary }]}>
                    {contact.relationship}
                  </Text>
                </View>
              </View>

              <View style={styles.contactDetails}>
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                    📱 Phone:
                  </Text>
                  <Text style={[styles.detailValue, { color: theme.text }]}>
                    {contact.phone}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                    ✉️ Email:
                  </Text>
                  <Text style={[styles.detailValue, { color: theme.text }]}>
                    {contact.email}
                  </Text>
                </View>
              </View>

              <View style={styles.contactActions}>
                <TouchableOpacity
                  style={[styles.actionButton, { borderColor: theme.border }]}
                  onPress={() => navigation.navigate('EditContact', { contact })}
                >
                  <Text style={[styles.actionText, { color: theme.secondary }]}>
                    Edit
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, { borderColor: theme.border }]}
                  onPress={() => handleDeleteContact(contact.id, contact.name)}
                >
                  <Text style={[styles.actionText, { color: theme.danger }]}>
                    Delete
                  </Text>
                </TouchableOpacity>
              </View>
            </Card>
          ))
        )}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: theme.background, borderTopColor: theme.border }]}>
        <Button
          title="+ Add Emergency Contact"
          onPress={() => navigation.navigate('AddContact')}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  header: {
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  description: {
    fontSize: fontSize.sm,
    textAlign: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyText: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.sm,
  },
  emptySubtext: {
    fontSize: fontSize.sm,
    textAlign: 'center',
  },
  contactCard: {
    marginBottom: spacing.md,
  },
  contactHeader: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  contactAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#0EA5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
  contactInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  contactName: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
  },
  contactRelation: {
    fontSize: fontSize.sm,
    marginTop: spacing.xs / 2,
  },
  contactDetails: {
    marginBottom: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    marginVertical: spacing.xs / 2,
  },
  detailLabel: {
    fontSize: fontSize.sm,
    width: 80,
  },
  detailValue: {
    fontSize: fontSize.sm,
    flex: 1,
  },
  contactActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    padding: spacing.sm,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: spacing.xs,
  },
  actionText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.lg,
    borderTopWidth: 1,
  }
});
