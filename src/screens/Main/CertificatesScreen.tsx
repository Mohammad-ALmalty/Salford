import React from 'react';
import { FlatList, Image, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import Header from '../../components/common/Header';
import StateView from '../../components/common/StateView';
import RadialMenu from '../../components/footer/RadialMenu';
import { useAuth } from '../../hooks/useAuth';
import { useMyCourses } from '../../hooks/useMyCourses';
import { useUI } from '../../theme/ThemeProvider';
import { useAppConfig } from '../../context/AppConfigContext';

/** شهادة لكل كورس وصل تقدّمه إلى 100% */
const CertificatesScreen = () => {
  const ui = useUI();
  const navigation = useNavigation<any>();
  const { brand } = useAppConfig();
  const { user } = useAuth();
  const { courses, isLoading, isError, isRefetching, refresh } = useMyCourses();
  return (
    <View style={[styles.container, { backgroundColor: ui.bg }]}>
      <Header title="Certifications" />
      <FlatList
        data={courses.filter(c => c.progress === 100)}
        keyExtractor={c => c.id}
        contentContainerStyle={styles.list}
        refreshing={isRefetching}
        onRefresh={refresh}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: ui.card, borderColor: ui.accent }]}>
            <Image source={require('../../assets/figma/success.png')} style={styles.seal} />
            <Text style={[styles.small, { color: ui.muted }]}>{brand.name} certifies that</Text>
            <Text style={[styles.name, { color: ui.link }]}>{user?.displayName}</Text>
            <Text style={[styles.small, { color: ui.muted }]}>has completed</Text>
            <Text style={[styles.course, { color: ui.title }]}>{item.title}</Text>
            {!!item.completedAt && (
              <Text style={[styles.small, { color: ui.muted }]}>{new Date(item.completedAt).toLocaleDateString()}</Text>
            )}
          </View>
        )}
        ListEmptyComponent={
          <StateView
            loading={isLoading}
            title={isError ? 'Could not load your certifications' : 'No certifications yet'}
            message={isError ? 'Check your connection and try again.' : 'Finish every lesson in a course to earn one.'}
            actionLabel={isError ? 'Try again' : 'Go to my courses'}
            onAction={isError ? refresh : () => navigation.navigate('Main', { screen: 'Courses' })}
          />
        }
      />
      <RadialMenu />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { paddingHorizontal: 20, paddingTop: 32, paddingBottom: 150, gap: 15 },
  card: { borderRadius: 30, borderWidth: 1, padding: 24, alignItems: 'center', gap: 6 },
  seal: { width: 56, height: 56, marginBottom: 6 },
  small: { fontFamily: 'Montserrat-Medium', fontSize: 12 },
  name: { fontFamily: 'ClashDisplay-Bold', fontSize: 24, textAlign: 'center' },
  course: { fontFamily: 'ClashDisplay-Semibold', fontSize: 16, textAlign: 'center' },
});

export default CertificatesScreen;
