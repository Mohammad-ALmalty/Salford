import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import Header from '../../components/common/Header';
import Avatar from '../../components/common/Avatar';
import { ArrowIcon } from '../../components/icons';
import { useAuth } from '../../hooks/useAuth';
import { useUI } from '../../theme/ThemeProvider';
import { MAIN_ROUTES, STACK_ROUTES } from '../../constants/routes';

const MENU = [
  { label: 'Your Current Courses', route: MAIN_ROUTES.COURSES },
  { label: 'Your History', route: STACK_ROUTES.HISTORY },
  { label: 'Certifications Earned', route: STACK_ROUTES.CERTIFICATES },
  { label: 'Settings', route: STACK_ROUTES.SETTINGS },
];

const ProfileScreen = () => {
  const navigation = useNavigation<any>();
  const ui = useUI();
  const { user } = useAuth();
  return (
    <View style={[styles.container, { backgroundColor: ui.bg }]}>
      <Header title="Profile" onBackPress={() => navigation.navigate(MAIN_ROUTES.HOME)} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Edit profile"
          activeOpacity={0.85}
          style={[styles.profile, { backgroundColor: ui.card }]}
          onPress={() => navigation.navigate(STACK_ROUTES.EDIT_PROFILE)}
        >
          <Avatar uri={user?.photoURL} name={user?.displayName} size={66} />
          <View style={styles.info}>
            <Text style={[styles.name, { color: ui.title }]} numberOfLines={1}>{user?.displayName}</Text>
            <Text style={[styles.email, { color: ui.link }]} numberOfLines={1}>{user?.email}</Text>
          </View>
        </TouchableOpacity>
        {MENU.map(({ label, route }) => (
          <TouchableOpacity
            key={route}
            accessibilityRole="button"
            activeOpacity={0.85}
            style={[styles.item, { backgroundColor: ui.card }]}
            onPress={() => navigation.navigate(route)}
          >
            <Text style={[styles.label, { color: ui.title }]}>{label}</Text>
            <View style={[styles.arrow, { backgroundColor: ui.primary }]}>
              <ArrowIcon width={60} height={60} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 32, paddingBottom: 150, gap: 15 },
  profile: { height: 100, borderRadius: 30, paddingHorizontal: 20, marginBottom: 15, flexDirection: 'row', alignItems: 'center', gap: 14 },
  info: { flex: 1, gap: 5 },
  name: { fontFamily: 'ClashDisplay-Semibold', fontSize: 18, lineHeight: 23, textTransform: 'capitalize' },
  email: { fontFamily: 'ClashDisplay-Regular', fontSize: 14, lineHeight: 18 },
  item: { height: 70, borderRadius: 30, paddingLeft: 25, paddingRight: 21, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { flex: 1, fontFamily: 'ClashDisplay-Medium', fontSize: 16, lineHeight: 20 },
  arrow: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});

export default ProfileScreen;
