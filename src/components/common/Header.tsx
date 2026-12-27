import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useUI } from '../../theme/ThemeProvider';
import { useNotifications } from '../../hooks/useNotifications';
import { STACK_ROUTES } from '../../constants/routes';
import { BackIcon, BellIcon } from '../icons';

const HIT = { top: 8, bottom: 8, left: 8, right: 8 };

/** المسافة العلوية: 60px في Figma تشمل شريط الحالة */
export const useTopSpacing = (extra = 16) => useSafeAreaInsets().top + extra;

export const BackButton = ({ onPress }: { onPress?: () => void }) => {
  const navigation = useNavigation();
  const ui = useUI();
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel="Go back"
      hitSlop={HIT}
      style={[styles.circle, { backgroundColor: ui.card }]}
      onPress={onPress ?? (() => navigation.goBack())}
    >
      <BackIcon width={20} height={20} color={ui.title} />
    </TouchableOpacity>
  );
};

export const NotificationButton = () => {
  const navigation = useNavigation<any>();
  const ui = useUI();
  const { unreadCount } = useNotifications();
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
      hitSlop={HIT}
      style={[styles.circle, { backgroundColor: ui.card }]}
      onPress={() => navigation.navigate(STACK_ROUTES.NOTIFICATIONS)}
    >
      <BellIcon width={20} height={20} color={ui.title} />
      {unreadCount > 0 && <View style={[styles.dot, { borderColor: ui.card }]} />}
    </TouchableOpacity>
  );
};

type Props = {
  title: string;
  showBack?: boolean;
  showNotification?: boolean;
  onBackPress?: () => void;
};

const Header = ({ title, showBack = true, showNotification = true, onBackPress }: Props) => {
  const ui = useUI();
  const paddingTop = useTopSpacing();
  return (
    <View style={[styles.container, { paddingTop }]}>
      {showBack ? <BackButton onPress={onBackPress} /> : <View style={styles.spacer} />}
      <Text style={[styles.title, { color: ui.title }]} numberOfLines={1}>{title}</Text>
      {showNotification ? <NotificationButton /> : <View style={styles.spacer} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: 'Montserrat-Medium',
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: 0.36,
  },
  circle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  spacer: { width: 40, height: 40 },
  dot: {
    position: 'absolute', top: 9, right: 9, width: 8, height: 8,
    borderRadius: 4, borderWidth: 1, backgroundColor: '#F15555',
  },
});

export default Header;
