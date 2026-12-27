import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { resolveImage } from '../../utils/media';
import { useUI } from '../../theme/ThemeProvider';

type Props = { uri?: string; name?: string; size?: number };

/** صورة المستخدم، أو الحرف الأول من اسمه إن لم توجد صورة */
const Avatar = ({ uri, name, size = 40 }: Props) => {
  const ui = useUI();
  const shape = { width: size, height: size, borderRadius: size / 2 };
  const [failedUri, setFailedUri] = React.useState<string>();

  if (uri && uri !== failedUri) {
    return <Image source={resolveImage(uri)} style={shape} onError={() => setFailedUri(uri)} />;
  }
  return (
    <View style={[shape, styles.fallback, { backgroundColor: ui.navy }]}>
      <Text style={[styles.initial, { fontSize: size * 0.42 }]}>{(name || '?').charAt(0).toUpperCase()}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center' },
  initial: { color: '#FFFFFF', fontFamily: 'Montserrat-SemiBold', includeFontPadding: false },
});

export default Avatar;
