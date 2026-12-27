import React from 'react';
import { Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useAppConfig } from '../../context/AppConfigContext';
import { useUI } from '../../theme/ThemeProvider';
import { resolveImage } from '../../utils/media';

// أقطار الدوائر وارتفاعها من أسفل الشاشة في Figma (390×844)
const CIRCLES = [
  { size: 482, top: 243, opacity: 0.7 },
  { size: 402, top: 203, opacity: 0.8 },
  { size: 302, top: 153, opacity: 1 },
];

const SplashScreen = () => {
  const { width, height } = useWindowDimensions();
  const { brand } = useAppConfig();
  const ui = useUI();
  const scale = width / 390;

  return (
    <View style={[styles.container, { backgroundColor: ui.bg }]}>
      {brand.logo ? (
        <View style={[styles.logo, { top: height * 0.255 }]}>
          <Image source={resolveImage(brand.logo)} style={styles.customLogo} resizeMode="contain" />
          <Text style={[styles.name, { color: ui.navy }]}>{brand.name}</Text>
          <Text style={[styles.tagline, { color: ui.link }]}>{brand.tagline}</Text>
        </View>
      ) : (
        <Image
          accessibilityLabel={brand.name}
          source={require('../../assets/figma/logo.png')}
          style={{ position: 'absolute', top: height * 0.255, width: 289 * scale, height: 251 * scale }}
          resizeMode="contain"
        />
      )}
      {CIRCLES.map(({ size, top, opacity }) => (
        <View
          key={size}
          style={{
            position: 'absolute',
            top: height - top * scale,
            width: size * scale,
            height: size * scale,
            borderRadius: (size * scale) / 2,
            backgroundColor: ui.primary,
            opacity,
          }}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', overflow: 'hidden' },
  logo: { position: 'absolute', alignItems: 'center' },
  customLogo: { width: 170, height: 170 },
  name: { fontFamily: 'ClashDisplay-Bold', fontSize: 44, marginTop: 12 },
  tagline: { fontFamily: 'Montserrat-Medium', fontSize: 17 },
});

export default SplashScreen;
