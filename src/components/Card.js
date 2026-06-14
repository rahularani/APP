// Card Component — Professional elevation and spacing
import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { spacing, borderRadius } from '../constants/theme';

export const Card = ({ children, style, onPress, accent, elevation = 'md', ...props }) => {
  const { theme } = useTheme();
  const Container = onPress ? TouchableOpacity : View;

  // Accent bar colors: 'red' | 'blue' | 'green' | 'purple' | 'orange'
  const accentColor = accent === 'red'    ? theme.danger
                    : accent === 'blue'   ? theme.primary
                    : accent === 'green'  ? theme.success
                    : accent === 'purple' ? theme.secondary
                    : accent === 'orange' ? theme.warning
                    : null;

  // Professional elevation levels
  const shadowStyle = theme.shadow[elevation] || theme.shadow.md;

  return (
    <Container
      style={[
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
          ...shadowStyle,
        },
        style,
      ]}
      onPress={onPress}
      activeOpacity={onPress ? 0.75 : 1}
      {...props}
    >
      {accentColor && (
        <View style={[styles.accentBar, { backgroundColor: accentColor }]} />
      )}
      {children}
    </Container>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.card,
    padding: spacing.cardPadding,
    marginBottom: spacing.itemGap,
    borderWidth: 1,
    overflow: 'hidden',
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: borderRadius.card,
    borderBottomLeftRadius: borderRadius.card,
  },
});
