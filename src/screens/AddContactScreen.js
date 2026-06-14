// Add Emergency Contact Screen
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../contexts/AuthContext';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { addEmergencyContact, updateEmergencyContact } from '../services/contactService';
import { spacing, fontSize, fontWeight } from '../constants/theme';

export const AddContactScreen = ({ navigation, route }) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const isEditing = route.params?.contact !== undefined;
  const existingContact = route.params?.contact;

  const [name, setName] = useState(existingContact?.name || '');
  const [phone, setPhone] = useState(existingContact?.phone || '');
  const [email, setEmail] = useState(existingContact?.email || '');
  const [relationship, setRelationship] = useState(existingContact?.relationship || '');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\+?[\d\s\-()]+$/.test(phone)) {
      newErrors.phone = 'Invalid phone number';
    }

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Invalid email address';
    }

    if (!relationship.trim()) {
      newErrors.relationship = 'Relationship is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setLoading(true);

    const contactData = {
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      relationship: relationship.trim()
    };

    let result;
    if (isEditing) {
      result = await updateEmergencyContact(existingContact.id, contactData);
    } else {
      result = await addEmergencyContact(user.uid, contactData);
    }

    setLoading(false);

    if (result.success) {
      Alert.alert(
        'Success',
        `Contact ${isEditing ? 'updated' : 'added'} successfully`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } else {
      Alert.alert('Error', result.error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={[styles.container, { backgroundColor: theme.background }]}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Card style={styles.formCard}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>
              {isEditing ? 'Edit Contact' : 'Add Emergency Contact'}
            </Text>
            <Text style={[styles.description, { color: theme.textSecondary }]}>
              This person will be notified during emergencies
            </Text>
          </View>

        <View style={styles.form}>
          <Input
            label="Full Name"
            value={name}
            onChangeText={setName}
            placeholder="John Doe"
            error={errors.name}
          />

          <Input
            label="Phone Number"
            value={phone}
            onChangeText={setPhone}
            placeholder="+1 234 567 8900"
            keyboardType="phone-pad"
            error={errors.phone}
          />

          <Input
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            placeholder="john@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
          />

          <Input
            label="Relationship"
            value={relationship}
            onChangeText={setRelationship}
            placeholder="Family, Friend, Colleague, etc."
            error={errors.relationship}
          />

          <Button
            title={isEditing ? 'Update Contact' : 'Add Contact'}
            onPress={handleSave}
            loading={loading}
            style={styles.saveButton}
          />

          <Button
            title="Cancel"
            onPress={() => navigation.goBack()}
            variant="outline"
          />
        </View>
      </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    justifyContent: 'center',
    flexGrow: 1,
  },
  formCard: {
    padding: spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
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
  form: {
    width: '100%',
  },
  saveButton: {
    marginBottom: spacing.md,
  }
});
