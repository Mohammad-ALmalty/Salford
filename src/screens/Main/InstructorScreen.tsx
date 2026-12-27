import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useRoute } from '@react-navigation/native';

import Header from '../../components/common/Header';
import Avatar from '../../components/common/Avatar';
import StateView from '../../components/common/StateView';
import CourseCard from '../../components/course/CourseCard';
import { useCourses } from '../../hooks/useCourses';
import { useUI } from '../../theme/ThemeProvider';

const InstructorScreen = () => {
  const ui = useUI();
  const { instructorName } = useRoute<any>().params;
  const { courses, isLoading } = useCourses();
  const mine = courses.filter(c => c.author === instructorName);
  const students = mine.reduce((sum, c) => sum + c.enrolledCount, 0);
  const rating = mine.length ? mine.reduce((sum, c) => sum + c.rating, 0) / mine.length : 0;

  return (
    <View style={[styles.container, { backgroundColor: ui.bg }]}>
      <Header title="Instructor" />
      <FlatList
        data={mine}
        keyExtractor={c => c.id}
        renderItem={({ item }) => <CourseCard course={item} fullWidth />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={[styles.card, { backgroundColor: ui.card }]}>
            <Avatar name={instructorName} size={80} />
            <Text style={[styles.name, { color: ui.title }]}>{instructorName}</Text>
            <View style={styles.stats}>
              {[[students, 'Students'], [mine.length, 'Courses'], [rating.toFixed(1), 'Rating']].map(([value, label]) => (
                <View key={label} style={styles.stat}>
                  <Text style={[styles.value, { color: ui.link }]}>{value}</Text>
                  <Text style={[styles.label, { color: ui.muted }]}>{label}</Text>
                </View>
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={<StateView loading={isLoading} title="No published courses" />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { paddingHorizontal: 20, paddingTop: 32, paddingBottom: 40, gap: 22 },
  card: { borderRadius: 30, padding: 24, alignItems: 'center', gap: 12 },
  name: { fontFamily: 'ClashDisplay-Semibold', fontSize: 22 },
  stats: { flexDirection: 'row', alignSelf: 'stretch', justifyContent: 'space-around' },
  stat: { alignItems: 'center' },
  value: { fontFamily: 'ClashDisplay-Semibold', fontSize: 18 },
  label: { fontFamily: 'Montserrat-Medium', fontSize: 12 },
});

export default InstructorScreen;
