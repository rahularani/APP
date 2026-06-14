// Emergency History Screen
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../contexts/AuthContext';
import { Card } from '../components/Card';
import { LoadingScreen } from '../components/LoadingScreen';
import { getEmergencyHistory } from '../services/emergencyService';
import { spacing, fontSize, fontWeight } from '../constants/theme';

export const HistoryScreen = ({ navigation }) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  const loadHistory = async () => {
    const result = await getEmergencyHistory(user.uid);
    
    if (result.success) {
      setHistory(result.data);
    } else {
      Alert.alert('Error', 'Failed to load history. Pull down to retry.');
    }
    
    setLoading(false);
    setRefreshing(false);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadHistory();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const calculateDuration = (startTime, endTime) => {
    if (!endTime) return 'Ongoing';
    
    const start = new Date(startTime);
    const end = new Date(endTime);
    const durationMs = end - start;
    
    const minutes = Math.floor(durationMs / 60000);
    const seconds = Math.floor((durationMs % 60000) / 1000);
    
    return `${minutes}m ${seconds}s`;
  };

  const getTriggerIcon = (type) => {
    switch (type) {
      case 'manual':
        return '👆';
      case 'codeword':
        return '🎤';
      case 'volume':
        return '🔊';
      case 'gesture':
        return '✋';
      default:
        return '🚨';
    }
  };

  const getTriggerLabel = (type) => {
    switch (type) {
      case 'manual':
        return 'Manual SOS';
      case 'codeword':
        return 'Voice Code Word';
      case 'volume':
        return 'Volume Button';
      case 'gesture':
        return 'Gesture';
      default:
        return 'Unknown';
    }
  };

  if (loading) {
    return <LoadingScreen message="Loading history..." />;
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
            Emergency History
          </Text>
          <Text style={[styles.description, { color: theme.textSecondary }]}>
            Past emergency events and recordings
          </Text>
        </View>

        {history.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No emergency events recorded
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.textLight }]}>
              Your emergency history will appear here
            </Text>
          </Card>
        ) : (
          history.map((event) => (
            <Card
              key={event.id}
              style={styles.eventCard}
              onPress={() => navigation.navigate('EventDetails', { event })}
            >
              <View style={styles.eventHeader}>
                <View style={styles.triggerBadge}>
                  <Text style={styles.triggerIcon}>
                    {getTriggerIcon(event.triggerType)}
                  </Text>
                  <Text style={[styles.triggerText, { color: theme.text }]}>
                    {getTriggerLabel(event.triggerType)}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor:
                        event.status === 'active'
                          ? theme.danger
                          : event.status === 'resolved'
                          ? theme.success
                          : theme.textLight
                    }
                  ]}
                >
                  <Text style={styles.statusText}>
                    {event.status.toUpperCase()}
                  </Text>
                </View>
              </View>

              <View style={styles.eventDetails}>
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                    📅 Date:
                  </Text>
                  <Text style={[styles.detailValue, { color: theme.text }]}>
                    {formatDate(event.startTime)}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                    ⏱️ Duration:
                  </Text>
                  <Text style={[styles.detailValue, { color: theme.text }]}>
                    {calculateDuration(event.startTime, event.endTime)}
                  </Text>
                </View>

                {event.startLocation && (
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                      📍 Location:
                    </Text>
                    <Text style={[styles.detailValue, { color: theme.text }]} numberOfLines={1}>
                      {event.startLocation.latitude.toFixed(4)}, {event.startLocation.longitude.toFixed(4)}
                    </Text>
                  </View>
                )}

                {event.recordingUrl && (
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
                      🎵 Recording:
                    </Text>
                    <Text style={[styles.detailValue, { color: theme.secondary }]}>
                      Available
                    </Text>
                  </View>
                )}
              </View>

              <Text style={[styles.viewDetails, { color: theme.secondary }]}>
                Tap to view details →
              </Text>
            </Card>
          ))
        )}
      </ScrollView>
    </View>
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
  eventCard: {
    marginBottom: spacing.md,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  triggerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  triggerIcon: {
    fontSize: fontSize.lg,
    marginRight: spacing.xs,
  },
  triggerText: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
  },
  eventDetails: {
    marginBottom: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    marginVertical: spacing.xs / 2,
  },
  detailLabel: {
    fontSize: fontSize.sm,
    width: 90,
  },
  detailValue: {
    fontSize: fontSize.sm,
    flex: 1,
  },
  viewDetails: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    textAlign: 'right',
  }
});
