import React, { useRef, useState } from 'react';
import {
  FlatList, Image, NativeScrollEvent, NativeSyntheticEvent, StyleSheet, Text, TouchableOpacity,
  useWindowDimensions, View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Button from '../../components/common/Button';
import { AUTH_ROUTES } from '../../constants/routes';
import { useAppConfig } from '../../context/AppConfigContext';
import { useUI } from '../../theme/ThemeProvider';
import { resolveImage } from '../../utils/media';

export const ONBOARDING_KEY = 'onboarding_done';

/** شاشات الترحيب. الأولى (Welcome) والأخيرة بزر، وما بينهما بمؤشر Skip / Next */
const OnboardingScreen = () => {
  const navigation = useNavigation<any>();
  const { onboarding } = useAppConfig();
  const ui = useUI();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const list = useRef<FlatList>(null);
  const [index, setIndex] = useState(0);
  const lastIndex = onboarding.length - 1;
  const usable = height - insets.top - insets.bottom;

  const finish = () => {
    AsyncStorage.setItem(ONBOARDING_KEY, 'true').catch(() => {});
    navigation.replace(AUTH_ROUTES.LOGIN);
  };

  const next = () => {
    if (index >= lastIndex) return finish();
    list.current?.scrollToIndex({ index: index + 1 });
    setIndex(index + 1);
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));

  return (
    <View style={[styles.container, { backgroundColor: ui.bg, paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <FlatList
        ref={list}
        data={onboarding}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, i) => String(i)}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onMomentumScrollEnd={onScrollEnd}
        renderItem={({ item, index: i }) => (
          <View style={{ width }}>
            <Image
              source={resolveImage(item.image)}
              resizeMode="cover"
              style={[styles.image, { width: width - 35, height: Math.min((width - 35) * (431 / 355), usable * 0.53) }]}
            />
            <View style={styles.content}>
              <Text style={[styles.title, { color: ui.title }]} numberOfLines={1} adjustsFontSizeToFit>{item.title}</Text>
              <Text style={[styles.highlight, { color: ui.link }]} numberOfLines={1} adjustsFontSizeToFit>
                {item.highlight}
              </Text>
              <Text style={[styles.subtitle, { color: ui.muted }]}>{item.subtitle}</Text>
              {(!!item.buttonLabel || i === lastIndex) && (
                <Button label={item.buttonLabel || 'Start'} onPress={next} fullWidth={false} style={styles.button} />
              )}
            </View>
          </View>
        )}
      />
      {!onboarding[index]?.buttonLabel && index !== lastIndex && (
        <View style={[styles.footer, { bottom: insets.bottom + 40 }]}>
          <TouchableOpacity accessibilityRole="button" hitSlop={12} onPress={finish}>
            <Text style={[styles.nav, { color: ui.body }]}>Skip</Text>
          </TouchableOpacity>
          <View style={styles.dots}>
            {onboarding.slice(1).map((_, i) => (
              <View key={i} style={[styles.dot, { backgroundColor: ui.primary, opacity: i === index - 1 ? 1 : 0.2 }]} />
            ))}
          </View>
          <TouchableOpacity accessibilityRole="button" hitSlop={12} onPress={next}>
            <Text style={[styles.nav, { color: ui.title }]}>Next</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  image: { alignSelf: 'center', marginTop: 12, borderRadius: 32 },
  content: { paddingHorizontal: 20, marginTop: 36 },
  title: { fontFamily: 'ClashDisplay-Regular', fontSize: 28, lineHeight: 34, letterSpacing: 0.56 },
  highlight: { fontFamily: 'ClashDisplay-Bold', fontSize: 58, lineHeight: 68 },
  subtitle: { maxWidth: 310, marginTop: 4, fontFamily: 'Montserrat-Medium', fontSize: 20, lineHeight: 24, letterSpacing: 0.4 },
  button: { marginTop: 32 },
  footer: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  nav: { fontFamily: 'Montserrat-Regular', fontSize: 18, lineHeight: 28 },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
});

export default OnboardingScreen;
