// Emergency Event Details Screen
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking
} from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { LoadingScreen } from '../components/LoadingScreen';
import { getLocationUpdates } from '../services/emergencyService';
import { getGoogleMapsUrl, formatDate, formatDuration } from '../utils/formatters';
import { spacing, fontSize, fontWeight } from '../constants/theme';

export const EventDetailsScreen = ({ route, navigation }) => {
  const { theme } = useTheme();
  const { event } = route.params;
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLocationHistory();
  }, []);

  const loadLocationHistory = async () => {
    const result = await getLocationUpdates(event.id);
    
    if (result.success) {
      setLocations(result.data);
    }
    
    setLoading(false);
  };

  const openInMaps = () => {
    if (event.startLocation) {
      const url = getGoogleMapsUrl(
        event.startLocation.latitude,
        event.startLocation.longitude
      );
      Linking.openURL(url);
    }
  };

  const playRecording = () => {
    if (event.recordingUrl) {
      Alert.alert('Audio Recording', 'Recording playback would open here');
      // Implement audio player
    }
  };

  const getTriggerLabel = (type) => {
    const labels = {
      manual: 'Manual SOS Button',
      codeword: 'Voice Code Word',
      volume: 'Volume Button Pattern',
      gesture: 'Gesture Recognition'
    };
    return labels[type] || 'Unknown';
  };

  const getTriggerIcon = (type) => {
    const icons = {
      manual: '👆',
      codeword: '🎤',
      volume: '🔊',
      gesture: '✋'
    };
    return icons[type] || '🚨';
  };

  if (loading) {
    return <LoadingScreen message="Loading event details..." />;
  }

  const startTime = new Date(event.startTime);
  const endTime = event.endTime ? new Date(event.endTime) : null;
  const duration = endTime ? endTime - startTime : Date.now() - startTime;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Event Header */}
      <Card style={styles.headerCard}>
        <View style={styles.triggerRow}>
          <Text style={styles.triggerIcon}>
            {getTriggerIcon(event.triggerType)}
          </Text>
          <View style={styles.triggerInfo}>
            <Text style={[styles.triggerTitle, { color: theme.text }]}>
              {getTriggerLabel(event.triggerType)}
            </Text>
            <Text style={[styles.triggerSubtitle, { color: theme.textSecondary }]}>
              {formatDate(event.startTime)}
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
      </Card>

      {/* Event Details */}
      <Card style={styles.detailsCard}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>
          Event Details
        </Text>

        <View style={styles.detailRow}>
          <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
            Duration:
          </Text>
          <Text style={[styles.detailValue, { color: theme.text }]}>
            {formatDuration(duration)}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
            Start Time:
          </Text>
          <Text style={[styles.detailValue, { color: theme.text }]}>
            {startTime.toLocaleTimeString()}
          </Text>
        </View>

        {endTime && (
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
              End Time:
            </Text>
            <Text style={[styles.detailValue, { color: theme.text }]}>
              {endTime.toLocaleTimeString()}
            </Text>
          </View>
        )}

        <View style={styles.detailRow}>
          <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
            Location Updates:
          </Text>
          <Text style={[styles.detailValue, { color: theme.text }]}>
            {locations.length} updates
          </Text>
        </View>
      </Card>

      {/* Location Information */}
      {event.startLocation && (
        <Card style={styles.locationCard}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            Start Location
          </Text>

          <Text style={[styles.coordinates, { color: theme.textSecondary }]}>
            📍 {event.startLocation.latitude.toFixed(6)}, {event.startLocation.longitude.toFixed(6)}
          </Text>

          <Button
            title="Open in Maps"
            onPress={openInMaps}
            variant="secondary"
            size="small"
            style={styles.mapsButton}
          />
        </Card>
      )}

      {/* Audio Recording */}
      {event.recordingUrl && (
        <Card style={styles.recordingCard}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            Audio Evidence
          </Text>

          <Text style={[styles.recordingInfo, { color: theme.textSecondary }]}>
            🎵 Recording available
          </Text>

          <Button
            title="Play Recording"
            onPress={playRecording}
            variant="secondary"
            size="small"
            style={styles.playButton}
          />
        </Card>
      )}

      {/* Location History */}
      {locations.length > 0 && (
        <Card style={styles.historyCard}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            Location History
          </Text>

          {locations.map((loc, index) => (
            <View key={index} style={styles.locationItem}>
              <Text style={[styles.locationTime, { color: theme.textSecondary }]}>
                {new Date(loc.timestamp).toLocaleTimeString()}
              </Text>
              <Text style={[styles.locationCoords, { color: theme.text }]}>
                {loc.latitude.toFixed(4)}, {loc.longitude.toFixed(4)}
              </Text>
            </View>
          ))}
        </Card>
      )}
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
  headerCard: {
    marginBottom: spacing.md,
  },
  triggerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  triggerIcon: {
    fontSize: 40,
    marginRight: spacing.md,
  },
  triggerInfo: {
    flex: 1,
  },
  triggerTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
  },
  triggerSubtitle: {
    fontSize: fontSize.sm,
    marginTop: spacing.xs / 2,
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
  detailsCard: {
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    marginVertical: spacing.xs,
  },
  detailLabel: {
    fontSize: fontSize.sm,
    width: 120,
  },
  detailValue: {
    fontSize: fontSize.sm,
    flex: 1,
    fontWeight: fontWeight.medium,
  },
  locationCard: {
    marginBottom: spacing.md,
  },
  coordinates: {
    fontSize: fontSize.sm,
    marginBottom: spacing.md,
  },
  mapsButton: {
    marginTop: spacing.xs,
  },
  recordingCard: {
    marginBottom: spacing.md,
  },
  recordingInfo: {
    fontSize: fontSize.sm,
    marginBottom: spacing.md,
  },
  playButton: {
    marginTop: spacing.xs,
  },
  historyCard: {
    marginBottom: spacing.md,
  },
  locationItem: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  locationTime: {
    fontSize: fontSize.xs,
    marginBottom: spacing.xs / 2,
  },
  locationCoords: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  }
});
