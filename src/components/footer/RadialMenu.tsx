import React, { useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useUI } from '../../theme/ThemeProvider';
import { MAIN_ROUTES, STACK_ROUTES } from '../../constants/routes';
import {
  CloseIcon, NavBookmarkIcon, NavGearIcon, NavGridIcon, NavHomeIcon, NavProfileIcon, PlusIcon,
} from '../icons';

const DIAL = 254;
const ITEM = 62;

// إحداثيات مركز كل زر بالنسبة للزر الأوسط، من Figma (شاشة Home with navigation)
const ITEMS = [
  { route: MAIN_ROUTES.HOME, label: 'Home', Icon: NavHomeIcon, size: 20, x: -80, y: 20 },
  { route: MAIN_ROUTES.COURSES, label: 'My courses', Icon: NavGridIcon, size: 24, x: -63, y: -48 },
  { route: MAIN_ROUTES.SAVED, label: 'Saved courses', Icon: NavBookmarkIcon, size: 24, x: 0, y: -79 },
  { route: MAIN_ROUTES.PROFILE, label: 'Profile', Icon: NavProfileIcon, size: 24, x: 62, y: -48 },
  { route: STACK_ROUTES.SETTINGS, label: 'Settings', Icon: NavGearIcon, size: 21, x: 78, y: 20 },
] as const;

const TABS: string[] = Object.values(MAIN_ROUTES);

const RadialMenu = ({ activeRoute }: { activeRoute?: string }) => {
  const ui = useUI();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(progress, { toValue: open ? 1 : 0, friction: 8, tension: 60, useNativeDriver: true }).start();
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setOpen(false);
      return true;
    });
    return () => sub.remove();
  }, [open, progress]);

  const go = (route: string) => {
    setOpen(false);
    if (route === activeRoute) return;
    if (TABS.includes(route)) navigation.navigate('Main', { screen: route });
    else navigation.navigate(route);
  };

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {open && <Pressable accessibilityLabel="Close menu" style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} />}

      <Animated.View
        pointerEvents="box-none"
        style={[styles.dial, {
          bottom: insets.bottom + 85 - DIAL / 2,
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, 25] }) }],
        }]}
      >
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: progress, transform: [{ translateY: 13 }, { scale: progress }] }]}
        />
        {ITEMS.map(({ route, label, Icon, size, x, y }) => {
          const active = route === activeRoute;
          return (
            <Animated.View
              key={route}
              pointerEvents={open ? 'auto' : 'none'}
              style={[styles.item, {
                opacity: progress,
                transform: [
                  { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, x] }) },
                  { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, y] }) },
                  { scale: progress },
                ],
              }]}
            >
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={label}
                accessibilityState={{ selected: active }}
                onPress={() => go(route)}
                style={[styles.itemButton, { backgroundColor: active ? ui.navy : ui.card }]}
              >
                <Icon width={size} height={size} color={active ? '#FFFFFF' : ui.body} />
              </TouchableOpacity>
            </Animated.View>
          );
        })}

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={open ? 'Close menu' : 'Open menu'}
          activeOpacity={0.9}
          onPress={() => setOpen(value => !value)}
          style={[styles.fab, open ? [styles.fabOpen, { backgroundColor: ui.card }] : { backgroundColor: ui.primary }]}
        >
          {open
            ? <CloseIcon width={34} height={34} color={ui.title} />
            : <PlusIcon width={30} height={30} color="#FFFFFF" />}
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  dial: { position: 'absolute', alignSelf: 'center', width: DIAL, height: DIAL, alignItems: 'center', justifyContent: 'center' },
  backdrop: { borderRadius: DIAL / 2, backgroundColor: 'rgba(195,195,195,0.75)' },
  item: { position: 'absolute', width: ITEM, height: ITEM },
  itemButton: { flex: 1, borderRadius: ITEM / 2, alignItems: 'center', justifyContent: 'center' },
  fab: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  fabOpen: { width: 84, height: 84, borderRadius: 42 },
});

export default RadialMenu;
