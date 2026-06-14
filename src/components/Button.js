// Button Component — Professional interactive states
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { spacing, borderRadius, fontSize, fontWeight, layout } from '../constants/theme';

export const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  style,
  textStyle,
}) => {
  const { theme } = useTheme();

  const getStyle = () => {
    if (disabled) return { backgroundColor: theme.disabled, borderWidth: 0 };
    
    switch (variant) {
      case 'primary':
        return { 
          backgroundColor: theme.primary,
          borderWidth: 0,
        };
      
      case 'secondary':
        return { 
          backgroundColor: `${theme.primary}1A`,
          borderWidth: 0,
        };
      
      case 'ghost':
        return { 
          backgroundColor: `${theme.primary}14`,
          borderWidth: 0,
        };
      
      case 'danger':
        return { 
          backgroundColor: `${theme.danger}14`,
          borderWidth: 0,
        };
      
      case 'outline':
        return { 
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: `${theme.primary}44`,
        };
      
      case 'success':
        return {
          backgroundColor: theme.success,
          borderWidth: 0,
        };
      
      default:
        return { backgroundColor: theme.primary, borderWidth: 0 };
    }
  };

  const getTextColor = () => {
    if (disabled) return theme.textInverse;
    
    switch (variant) {
      case 'outline':
      case 'ghost':
      case 'secondary':
        return theme.primary;
      
      case 'danger':
        return theme.danger;
      
      case 'success':
        return theme.textInverse;
      
      default:
        return theme.textInverse;
    }
  };

  const getHeight = () => {
    switch (size) {
      case 'small':  return layout.buttonHeight.sm;
      case 'large':  return layout.buttonHeight.lg;
      default:       return layout.buttonHeight.md;
    }
  };

  const getPadding = () => {
    switch (size) {
      case 'small':  return { paddingVertical: 10, paddingHorizontal: spacing.md };
      case 'large':  return { paddingVertical: 16, paddingHorizontal: spacing.xl };
      default:       return { paddingVertical: 15, paddingHorizontal: spacing.lg };
    }
  };

  const getFontSize = () => {
    switch (size) {
      case 'small':  return fontSize.sm;
      case 'large':  return fontSize.lg;
      default:       return fontSize.md;
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        { minHeight: getHeight() },
        getPadding(),
        getStyle(),
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} size="small" />
      ) : (
        <Text style={[
          styles.text,
          { color: getTextColor(), fontSize: getFontSize() },
          textStyle,
        ]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: borderRadius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: fontWeight.bold,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
});
