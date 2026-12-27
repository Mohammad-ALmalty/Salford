import React from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import Header from '../../components/common/Header';
import RadialMenu from '../../components/footer/RadialMenu';
import { useAuth } from '../../hooks/useAuth';
import { useTheme, useUI } from '../../theme/ThemeProvider';
import { MAIN_ROUTES, STACK_ROUTES } from '../../constants/routes';

const Row = ({ label, value, onChange, onPress }: {
  label: string; value?: boolean; onChange?: (v: boolean) => void; onPress?: () => void;
}) => {
  const ui = useUI();
  return (
    <TouchableOpacity
      accessibilityRole={onChange ? undefined : 'button'}
      style={[styles.row, { backgroundColor: ui.card }]}
      onPress={onPress}
      disabled={!onPress}
    >
      <Text style={[styles.label, { color: ui.title }]}>{label}</Text>
      {onChange ? (
        <Switch
          accessibilityLabel={label}
          value={value}
          onValueChange={onChange}
          trackColor={{ false: ui.track, true: ui.primary }}
          thumbColor="#FFFFFF"
        />
      ) : (
        <Text style={[styles.chevron, { color: ui.muted }]}>›</Text>
      )}
    </TouchableOpacity>
  );
};

const SettingsScreen = () => {
  const navigation = useNavigation<any>();
  const ui = useUI();
  const { isDark, setMode } = useTheme();
  const { record, updateProfile, logout } = useAuth();
  const preferences = record?.preferences ?? { push: true, email: false };

  const setPush = async (push: boolean) => {
    const result = await updateProfile({ preferences: { ...preferences, push } });
    if (!result.success) Alert.alert('Setting not saved', result.error);
  };

  const confirmLogout = () =>
    Alert.alert('Log out?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: logout },
    ]);

  return (
    <View style={[styles.container, { backgroundColor: ui.bg }]}>
      <Header title="Settings" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={[styles.section, { color: ui.muted }]}>Account</Text>
        <Row label="Edit Profile" onPress={() => navigation.navigate(STACK_ROUTES.EDIT_PROFILE)} />
        <Row label="Change Password" onPress={() => navigation.navigate(STACK_ROUTES.CHANGE_PASSWORD)} />
        <Row label="My Schedule" onPress={() => navigation.navigate('Main', { screen: MAIN_ROUTES.SCHEDULE })} />

        <Text style={[styles.section, { color: ui.muted }]}>Preferences</Text>
        <Row label="Dark Mode" value={isDark} onChange={v => setMode(v ? 'dark' : 'light')} />
        <Row label="Push Notifications" value={preferences.push} onChange={setPush} />

        <Text style={[styles.section, { color: ui.muted }]}>Support</Text>
        <Row label="Chat with Admin" onPress={() => navigation.navigate(STACK_ROUTES.CHAT_ADMIN)} />

        <TouchableOpacity accessibilityRole="button" style={[styles.logout, { borderColor: ui.danger }]} onPress={confirmLogout}>
          <Text style={[styles.logoutText, { color: ui.danger }]}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
      <RadialMenu activeRoute={STACK_ROUTES.SETTINGS} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 170, gap: 10 },
  section: { marginTop: 14, marginLeft: 6, fontFamily: 'ClashDisplay-Semibold', fontSize: 14 },
  row: { height: 60, borderRadius: 30, paddingLeft: 25, paddingRight: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontFamily: 'ClashDisplay-Medium', fontSize: 16 },
  chevron: { fontSize: 24, lineHeight: 28 },
  logout: { marginTop: 20, height: 50, borderWidth: 1, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  logoutText: { fontFamily: 'Montserrat-SemiBold', fontSize: 16 },
});

export default SettingsScreen;
