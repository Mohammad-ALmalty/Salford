import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import Header from '../../components/common/Header';
import StateView from '../../components/common/StateView';
import CourseCard from '../../components/course/CourseCard';
import { useBookmarks } from '../../hooks/useBookmarks';
import { useCourses } from '../../hooks/useCourses';
import { useUI } from '../../theme/ThemeProvider';
import { MAIN_ROUTES } from '../../constants/routes';

const SavedScreen = () => {
  const ui = useUI();
  const navigation = useNavigation<any>();
  const { savedIds, isLoading: bookmarksLoading } = useBookmarks();
  const { courses, isLoading, isRefetching, refresh } = useCourses();
  return (
    <View style={[styles.container, { backgroundColor: ui.bg }]}>
      <Header title="Saved Courses" onBackPress={() => navigation.navigate(MAIN_ROUTES.HOME)} />
      <FlatList
        data={courses.filter(c => savedIds.includes(c.id))}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <CourseCard course={item} fullWidth />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshing={isRefetching}
        onRefresh={refresh}
        ListEmptyComponent={
          <StateView
            loading={isLoading || bookmarksLoading}
            title="No saved courses"
            message="Tap the bookmark on any course to keep it here."
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { paddingHorizontal: 20, paddingTop: 32, paddingBottom: 150, gap: 22 },
});

export default SavedScreen;
