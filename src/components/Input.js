// Input Component — Professional design with focus states
import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { spacing, borderRadius, fontSize, fontWeight } from '../constants/theme';

export const Input = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  error,
  multiline = false,
  numberOfLines = 1,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  style,
  ...props
}) => {
  const { theme } = useTheme();
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.container, style]}>
      {label && (
        <Text style={[styles.label, { color: focused ? theme.primary : theme.textLight }]}>
          {label}
        </Text>
      )}
      <View style={styles.row}>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.inputBg,
              borderColor: error ? theme.danger : (focused ? theme.primary : theme.inputBorder),
              borderWidth: focused ? 2 : 1.5,
              color: theme.inputText,
              height: multiline ? numberOfLines * 44 : 52,
            },
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.inputPlaceholder}
          secureTextEntry={secureTextEntry && !visible}
          multiline={multiline}
          numberOfLines={numberOfLines}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...props}
        />
        {secureTextEntry && (
          <TouchableOpacity 
            style={styles.eye} 
            onPress={() => setVisible(!visible)}
            hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
          >
            <Text style={{ fontSize: 18 }}>{visible ? '👁️' : '👁️‍🗨️'}</Text>
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={[styles.err, { color: theme.danger }]}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  label: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
    marginBottom: 7,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    transition: '0.2s',
  },
  row: { position: 'relative' },
  input: {
    width: '100%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: borderRadius.input,
    fontSize: 16,
    fontWeight: fontWeight.medium,
  },
  eye: {
    position: 'absolute',
    right: spacing.md,
    top: '50%',
    marginTop: -12,
    padding: spacing.xs,
  },
  err: { 
    fontSize: fontSize.xs, 
    marginTop: spacing.xs, 
    fontWeight: fontWeight.medium,
    paddingLeft: spacing.xs / 2,
  },
});
