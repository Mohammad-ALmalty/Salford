import React, { useEffect, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, ViewProps } from 'react-native';

/**
 * KeyboardAvoidingView يترك فراغاً أسفل الشاشة بعد إخفاء لوحة المفاتيح على Android 15+
 * (edge-to-edge)، لذلك نفعّله فقط أثناء ظهورها.
 */
const KeyboardView = (props: ViewProps) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setVisible(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return <KeyboardAvoidingView {...props} behavior="padding" enabled={Platform.OS === 'ios' || visible} />;
};

export default KeyboardView;
