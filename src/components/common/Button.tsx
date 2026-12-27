import React from 'react';
import { ActivityIndicator, StyleProp, StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useUI } from '../../theme/ThemeProvider';

type Props = {
  label: string;
  onPress: () => void;
  /** primary: تدرّج Figma · navy: كحلي · light: أبيض */
  variant?: 'primary' | 'navy' | 'light';
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

const Button = ({ label, onPress, variant = 'primary', fullWidth = true, disabled, loading, style }: Props) => {
  const ui = useUI();
  const isPrimary = variant === 'primary';
  const solid = variant === 'navy' ? ui.navy : '#FFFFFF';
  const color = variant === 'light' ? ui.navy : '#FFFFFF';
  const blocked = disabled || loading;

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ disabled: !!blocked, busy: !!loading }}
      activeOpacity={0.85}
      disabled={blocked}
      onPress={onPress}
      style={[!fullWidth && styles.compact, disabled && styles.disabled, style]}
    >
      <LinearGradient
        colors={isPrimary ? ui.gradient : [solid, solid]}
        start={{ x: 0, y: 0.35 }}
        end={{ x: 1, y: 0.65 }}
        style={[styles.button, isPrimary ? styles.large : styles.small]}
      >
        {loading ? (
          <ActivityIndicator color={color} />
        ) : (
          <Text style={[isPrimary ? styles.label : styles.smallLabel, { color }]}>{label}</Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  compact: { alignSelf: 'flex-start' },
  disabled: { opacity: 0.5 },
  button: { borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  large: { minHeight: 50, paddingHorizontal: 30 },
  small: { minHeight: 41, paddingHorizontal: 20, minWidth: 140 },
  label: { fontFamily: 'Montserrat-Medium', fontSize: 16, lineHeight: 20, letterSpacing: 0.64 },
  smallLabel: { fontFamily: 'Montserrat-SemiBold', fontSize: 14, lineHeight: 17 },
});

export default Button;
