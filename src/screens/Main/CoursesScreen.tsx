import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import Header from '../../components/common/Header';
import StateView from '../../components/common/StateView';
import CourseImage from '../../components/course/CourseImage';
import CourseMeta from '../../components/course/CourseMeta';
import { Author } from '../../components/course/CourseCard';
import { ClockIcon } from '../../components/icons';
import { MyCourse, useMyCourses } from '../../hooks/useMyCourses';
import { useUI } from '../../theme/ThemeProvider';
import { formatMinutes, parseDuration } from '../../services/course.service';
import { MAIN_ROUTES, STACK_ROUTES } from '../../constants/routes';

// مواضع النقاط على شريط التقدّم في Figma (من 310)
const DOTS = [12.5, 26.5, 52.3, 81.3];

const EnrolledCard = ({ course, onPress }: { course: MyCourse; onPress: () => void }) => {
  const ui = useUI();
  const minutesLeft = Math.round(parseDuration(course.duration) * (1 - course.progress / 100));
  return (
    <TouchableOpacity accessibilityRole="button" activeOpacity={0.9} onPress={onPress} style={[styles.card, { backgroundColor: ui.card }]}>
      <Text style={[styles.label, { color: ui.muted }]}>Your progress</Text>
      <View style={styles.progressRow}>
        <Text style={[styles.progress, { color: ui.link }]}>
          {course.progress === 100 ? 'Completed' : `${course.progress}%  complete`}
        </Text>
        {course.progress < 100 && (
          <View style={styles.time}>
            <ClockIcon width={10} height={10} color={ui.muted} />
            <Text style={[styles.timeText, { color: ui.muted }]}>{formatMinutes(minutesLeft)} left</Text>
          </View>
        )}
      </View>
      <View style={[styles.track, { backgroundColor: ui.track }]}>
        <View style={[styles.fill, { width: `${course.progress}%`, backgroundColor: ui.navy }]} />
        {DOTS.map(left => (
          <View key={left} style={[styles.dot, { left: `${left}%`, backgroundColor: left < course.progress ? '#EDF5FF' : ui.navy }]} />
        ))}
      </View>
      <View style={styles.body}>
        <View style={styles.info}>
          <Text style={[styles.title, { color: ui.title }]} numberOfLines={2}>{course.title}</Text>
          <Author name={course.author} />
          <View style={styles.meta}><CourseMeta items={[`${course.lessonsCount} Lessons`, course.duration]} /></View>
        </View>
        <CourseImage uri={course.image} style={styles.image} />
      </View>
    </TouchableOpacity>
  );
};

const CoursesScreen = () => {
  const ui = useUI();
  const navigation = useNavigation<any>();
  const { courses, isLoading, isError, isRefetching, refresh } = useMyCourses();
  return (
    <View style={[styles.container, { backgroundColor: ui.bg }]}>
      <Header title="My Courses" onBackPress={() => navigation.navigate(MAIN_ROUTES.HOME)} />
      <FlatList
        data={courses}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <EnrolledCard course={item} onPress={() => navigation.navigate(STACK_ROUTES.COURSE_DETAIL, { courseId: item.id })} />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshing={isRefetching}
        onRefresh={refresh}
        ListEmptyComponent={
          <StateView
            loading={isLoading}
            title={isError ? 'Could not load your courses' : 'No courses yet'}
            message={isError ? 'Check your connection and try again.' : 'Courses you join will appear here with your progress.'}
            actionLabel={isError ? 'Try again' : 'Browse courses'}
            onAction={isError ? refresh : () => navigation.navigate(MAIN_ROUTES.HOME)}
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { paddingHorizontal: 20, paddingTop: 32, paddingBottom: 150, gap: 15 },
  card: { borderRadius: 30, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 14 },
  label: { fontFamily: 'ClashDisplay-Medium', fontSize: 10, lineHeight: 14 },
  progressRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 26 },
  progress: { fontFamily: 'ClashDisplay-Semibold', fontSize: 14 },
  time: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  timeText: { fontFamily: 'Montserrat-Medium', fontSize: 10 },
  track: { height: 12, borderRadius: 6, overflow: 'hidden' },
  fill: { height: 12, borderRadius: 6 },
  dot: { position: 'absolute', top: 4, width: 4, height: 4, borderRadius: 2 },
  body: { flexDirection: 'row', alignItems: 'center', marginTop: 18, marginRight: -8, gap: 12 },
  info: { flex: 1 },
  title: { fontFamily: 'ClashDisplay-Medium', fontSize: 16, lineHeight: 20, textTransform: 'capitalize' },
  meta: { marginTop: 12 },
  image: { width: 113, height: 97, borderRadius: 20, backgroundColor: '#E0E0E0' },
});

export default CoursesScreen;
