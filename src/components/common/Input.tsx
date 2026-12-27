import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useUI } from '../../theme/ThemeProvider';
import { EyeOffIcon } from '../icons';

type Props = TextInputProps & { leftIcon?: React.ReactNode; error?: string };

const EyeIcon = ({ color }: { color: string }) => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7}>
    <Path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <Circle cx={12} cy={12} r={3} />
  </Svg>
);

const Input = ({ leftIcon, error, secureTextEntry, editable = true, style, onFocus, onBlur, ...rest }: Props) => {
  const ui = useUI();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const borderColor = error ? ui.danger : focused ? ui.primary : 'transparent';

  return (
    <View>
      <View style={[styles.field, { backgroundColor: ui.card, borderColor }, !editable && styles.readonly]}>
        {leftIcon}
        <TextInput
          {...rest}
          editable={editable}
          secureTextEntry={secureTextEntry && hidden}
          placeholderTextColor={ui.placeholder}
          onFocus={e => { setFocused(true); onFocus?.(e); }}
          onBlur={e => { setFocused(false); onBlur?.(e); }}
          style={[styles.input, { color: ui.title }, style]}
        />
        {secureTextEntry && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            hitSlop={10}
            onPress={() => setHidden(value => !value)}
          >
            {hidden ? <EyeOffIcon width={25} height={24} color="#979797" /> : <EyeIcon color="#979797" />}
          </TouchableOpacity>
        )}
      </View>
      {!!error && <Text style={[styles.error, { color: ui.danger }]}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  field: {
    height: 56, borderRadius: 12, borderWidth: 1, paddingHorizontal: 15,
    flexDirection: 'row', alignItems: 'center', gap: 14,
  },
  readonly: { opacity: 0.6 },
  input: { flex: 1, height: '100%', padding: 0, fontFamily: 'Montserrat-Regular', fontSize: 14 },
  error: { fontFamily: 'Montserrat-Medium', fontSize: 12, marginTop: 6, marginLeft: 4 },
});

export default Input;
