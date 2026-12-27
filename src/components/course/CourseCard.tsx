import React, { memo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useUI } from '../../theme/ThemeProvider';
import { Course } from '../../services/course.service';
import { useOpenCourse } from '../../hooks/useOpenCourse';
import BookmarkButton from './BookmarkButton';
import CourseImage from './CourseImage';

export const CARD_WIDTH = 202;

export const Author = ({ name }: { name: string }) => {
  const ui = useUI();
  return (
    <Text style={[styles.author, { color: ui.title }]} numberOfLines={1}>
      By:  <Text style={[styles.authorName, { color: ui.link }]}>{name}</Text>
    </Text>
  );
};

/** كارد الكورس كما في Figma: صورة 201px بحواف 30 والنص أسفلها */
const CourseCard = ({ course, fullWidth = false }: { course: Course; fullWidth?: boolean }) => {
  const ui = useUI();
  const openCourse = useOpenCourse();
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => openCourse(course)}
      style={fullWidth ? styles.full : styles.compact}
    >
      <View>
        <CourseImage uri={course.image} style={styles.image} />
        <View style={styles.price}>
          <Text style={styles.priceText}>{course.isFree ? 'Free' : `$${course.price}`}</Text>
        </View>
        <View style={styles.bookmark}><BookmarkButton courseId={course.id} /></View>
      </View>
      <Text style={[styles.title, { color: ui.title }]} numberOfLines={fullWidth ? 2 : 1}>{course.title}</Text>
      <Author name={course.author} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  compact: { width: CARD_WIDTH },
  full: { width: '100%' },
  image: { width: '100%', height: 201, borderRadius: 30, backgroundColor: '#E0E0E0' },
  price: {
    position: 'absolute', top: 12, left: 12, height: 31, minWidth: 63, paddingHorizontal: 16,
    borderRadius: 30, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center',
  },
  priceText: { fontFamily: 'Montserrat-Bold', fontSize: 12, lineHeight: 15, color: '#1C1C1C' },
  bookmark: { position: 'absolute', right: 12, bottom: 12 },
  title: {
    marginTop: 10, fontFamily: 'ClashDisplay-Semibold', fontSize: 18, lineHeight: 22,
    letterSpacing: 0.36, textTransform: 'capitalize',
  },
  author: { marginTop: 4, fontFamily: 'ClashDisplay-Regular', fontSize: 12, lineHeight: 15 },
  authorName: { fontFamily: 'ClashDisplay-Medium', textTransform: 'capitalize' },
});

export default memo(CourseCard);
