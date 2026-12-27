import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

import Header from '../../components/common/Header';
import StateView from '../../components/common/StateView';
import CourseMeta from '../../components/course/CourseMeta';
import RadialMenu from '../../components/footer/RadialMenu';
import { ArrowIcon } from '../../components/icons';
import { useCategories, useCourse, useCourses } from '../../hooks/useCourses';
import { useOpenCourse } from '../../hooks/useOpenCourse';
import { useUI } from '../../theme/ThemeProvider';
import { apiErrorMessage } from '../../api/client';
import { STACK_ROUTES } from '../../constants/routes';

const CourseDetailScreen = () => {
  const ui = useUI();
  const navigation = useNavigation<any>();
  const { courseId } = useRoute<any>().params;
  const { data: course, isLoading, error, refetch } = useCourse(courseId);
  const { courses: related } = useCourses({ category: course?.category ?? '-' });
  const categories = useCategories();
  const openCourse = useOpenCourse();

  if (!course) {
    return (
      <View style={[styles.container, { backgroundColor: ui.bg }]}>
        <Header title="Course Details" />
        <StateView
          loading={isLoading}
          title="Could not load this course"
          message={apiErrorMessage(error)}
          actionLabel="Try again"
          onAction={refetch}
        />
      </View>
    );
  }

  // الكورس الحالي أولاً ثم بقية كورسات نفس المسار
  const path = [course, ...related.filter(c => c.id !== course.id)];
  const totalLessons = path.reduce((sum, c) => sum + c.lessonsCount, 0);
  const label = categories.find(c => c.id === course.category.toLowerCase())?.label ?? course.category;

  return (
    <View style={[styles.container, { backgroundColor: ui.bg }]}>
      <Header title="Course Details" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={[styles.tag, { color: ui.muted }]}>{label}</Text>
        <Text style={[styles.title, { color: ui.title }]}>{course.title}</Text>
        <Text style={[styles.description, { color: ui.body }]} numberOfLines={3}>{course.description}</Text>

        <View style={styles.pills}>
          <Text style={[styles.pill, { backgroundColor: ui.navy }]}>
            {path.length} {path.length === 1 ? 'Course' : 'Courses'}
          </Text>
          <Text style={[styles.pill, { backgroundColor: ui.accent }]}>{totalLessons} Lessons</Text>
        </View>

        {path.map(item => (
          <TouchableOpacity
            key={item.id}
            accessibilityRole="button"
            activeOpacity={0.85}
            style={[styles.card, { backgroundColor: ui.card }]}
            onPress={() => openCourse(item, STACK_ROUTES.COURSE_PLAYER)}
          >
            <View style={styles.cardTop}>
              <Text style={[styles.cardTitle, { color: ui.title }]} numberOfLines={1}>{item.title}</Text>
              <View style={[styles.arrow, { backgroundColor: ui.primary }]}>
                <ArrowIcon width={33} height={33} color="#FFFFFF" />
              </View>
            </View>
            <CourseMeta items={[`${item.lessonsCount} Lessons`, `${item.chaptersCount} Chapters`]} right={item.duration} />
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => navigation.navigate(STACK_ROUTES.INSTRUCTOR, { instructorName: course.author })}
        >
          <Text style={[styles.instructor, { color: ui.link }]}>More from {course.author}</Text>
        </TouchableOpacity>
      </ScrollView>
      <RadialMenu />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 32, paddingBottom: 150 },
  tag: { fontFamily: 'ClashDisplay-Semibold', fontSize: 16, lineHeight: 20, textTransform: 'capitalize' },
  title: { fontFamily: 'ClashDisplay-Semibold', fontSize: 24, lineHeight: 29 },
  description: { marginTop: 8, fontFamily: 'ClashDisplay-Regular', fontSize: 14, lineHeight: 18 },
  pills: { flexDirection: 'row', gap: 12, marginTop: 20, marginBottom: 30 },
  pill: {
    color: '#FFFFFF', fontFamily: 'Montserrat-SemiBold', fontSize: 14, lineHeight: 17,
    paddingHorizontal: 20, paddingVertical: 12, borderRadius: 20, overflow: 'hidden',
  },
  card: { borderRadius: 30, padding: 20, marginBottom: 15, gap: 8 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cardTitle: { flex: 1, fontFamily: 'ClashDisplay-Semibold', fontSize: 16, lineHeight: 20, textTransform: 'capitalize' },
  arrow: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  instructor: { textAlign: 'center', paddingVertical: 12, fontFamily: 'Montserrat-SemiBold', fontSize: 14 },
});

export default CourseDetailScreen;
