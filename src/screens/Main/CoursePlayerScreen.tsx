import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import Svg, { Path } from 'react-native-svg';
import Video from 'react-native-video';
import YoutubePlayer from 'react-native-youtube-iframe';

import Avatar from '../../components/common/Avatar';
import StateView from '../../components/common/StateView';
import { BackButton } from '../../components/common/Header';
import CourseImage from '../../components/course/CourseImage';
import CourseMeta from '../../components/course/CourseMeta';
import RadialMenu from '../../components/footer/RadialMenu';
import { BookIcon, CheckIcon } from '../../components/icons';
import { useAuth } from '../../hooks/useAuth';
import { useCourse } from '../../hooks/useCourses';
import { useUI } from '../../theme/ThemeProvider';
import { getProgress, lessonKey } from '../../services/course.service';
import { updateProgressApi, UserRecord } from '../../api/user.api';
import { apiErrorMessage } from '../../api/client';
import { getYoutubeId, resolveVideo } from '../../utils/media';

const CoursePlayerScreen = () => {
  const ui = useUI();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const queryClient = useQueryClient();
  const { courseId } = useRoute<any>().params;
  const { user, record } = useAuth();
  const { data: course, isLoading, error, refetch } = useCourse(courseId);
  const [playing, setPlaying] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [current, setCurrent] = useState(0);

  if (!course) {
    return (
      <View style={[styles.container, { backgroundColor: ui.bg, paddingTop: insets.top + 16 }]}>
        <View style={styles.loadingBack}><BackButton /></View>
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

  const completed = record?.progress.find(p => p.courseId === course.id)?.completedLessons ?? [];
  const videoHeight = Math.round(width * (220 / 390));
  const section = course.sections[current];
  const videoUrl = section?.videoUrl || course.videoUrl;
  const youtubeId = getYoutubeId(videoUrl);
  const source = resolveVideo(videoUrl);
  const currentKey = section ? lessonKey(section, current) : 'main';

  const setLessonDone = async (key: string, done: boolean) => {
    if (!user) return;
    try {
      const response = await updateProgressApi(user.id, course.id, key, done);
      queryClient.setQueryData<UserRecord>(['me', user.id], old =>
        old && { ...old, progress: response.data ?? old.progress });
    } catch (err) {
      Alert.alert('Progress not saved', apiErrorMessage(err));
    }
  };

  const onEnd = () => {
    setPlaying(false);
    if (!completed.includes(currentKey)) setLessonDone(currentKey, true);
  };

  const play = (index: number) => {
    setCurrent(index);
    setVideoError(false);
    setPlaying(true);
  };

  return (
    <View style={[styles.container, { backgroundColor: ui.bg, paddingTop: insets.top }]}>
      <View style={[styles.player, { height: videoHeight }]}>
        {playing && youtubeId ? (
          <YoutubePlayer
            key={currentKey}
            height={videoHeight}
            width={width}
            videoId={youtubeId}
            play
            onChangeState={(state: string) => state === 'ended' && onEnd()}
            onError={() => { setVideoError(true); setPlaying(false); }}
          />
        ) : playing && source ? (
          <Video
            key={currentKey}
            source={source}
            style={{ width, height: videoHeight }}
            controls
            resizeMode="contain"
            onEnd={onEnd}
            onError={() => { setVideoError(true); setPlaying(false); }}
          />
        ) : (
          <>
            <CourseImage uri={course.image} style={styles.cover} />
            <View style={styles.shade} />
            {videoError || !source ? (
              <Text style={styles.videoError}>This video is not available right now.</Text>
            ) : (
              <TouchableOpacity accessibilityRole="button" accessibilityLabel="Play" style={styles.play} onPress={() => play(current)}>
                <Svg width={18} height={18} viewBox="0 0 24 24">
                  <Path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" fill="#6E6E6E" />
                </Svg>
              </TouchableOpacity>
            )}
          </>
        )}
        <View style={styles.back}><BackButton /></View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <CourseMeta items={[`${course.lessonsCount} Lessons`, `${course.chaptersCount} Chapters`, `${getProgress(course, completed)}% Done`]} />
        <Text style={[styles.title, { color: ui.title }]}>{course.title}</Text>

        {course.enrolledCount > 0 && (
          <View style={styles.students} accessibilityLabel={`${course.enrolledCount} students enrolled`}>
            {course.students?.map((student, i) => (
              <View key={i} style={[styles.student, { borderColor: ui.bg }, i > 0 && styles.overlap]}>
                <Avatar uri={student.photoURL} name={student.initial} size={46} />
              </View>
            ))}
            <View style={[styles.student, styles.overlap, styles.count, { borderColor: ui.bg, backgroundColor: ui.primary }]}>
              <Text style={styles.countText}>{course.enrolledCount}</Text>
            </View>
          </View>
        )}

        <Text style={[styles.heading, { color: ui.title }]}>Description</Text>
        <Text style={[styles.description, { color: ui.body }]}>{course.description}</Text>

        <View style={styles.sections}>
          {course.sections.map((item, i) => {
            const key = lessonKey(item, i);
            const done = completed.includes(key);
            return (
              <View key={key} style={styles.section}>
                <TouchableOpacity
                  accessibilityRole="checkbox"
                  accessibilityLabel={`Mark ${item.title} as complete`}
                  accessibilityState={{ checked: done }}
                  onPress={() => setLessonDone(key, !done)}
                  style={[styles.sectionIcon, { backgroundColor: done ? ui.navy : ui.primary }]}
                >
                  {done
                    ? <CheckIcon width={22} height={22} color="#FFFFFF" />
                    : <BookIcon width={20} height={19} color="#FFFFFF" />}
                </TouchableOpacity>
                <TouchableOpacity accessibilityRole="button" style={styles.sectionText} onPress={() => play(i)}>
                  <Text style={[styles.week, { color: ui.body }]}>
                    {[item.week, item.duration].filter(Boolean).join('  ')}
                  </Text>
                  <Text style={[styles.sectionTitle, { color: playing && i === current ? ui.link : ui.title }]}>{item.title}</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      </ScrollView>
      <RadialMenu />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingBack: { paddingHorizontal: 20 },
  player: { width: '100%', backgroundColor: '#000000', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  cover: { position: 'absolute', width: '100%', height: '100%' },
  shade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.4)' },
  play: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  videoError: { color: '#FFFFFF', fontFamily: 'Montserrat-Medium', fontSize: 14 },
  back: { position: 'absolute', top: 15, left: 20 },
  content: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 150 },
  title: { marginTop: 4, fontFamily: 'ClashDisplay-Semibold', fontSize: 24, lineHeight: 30 },
  students: { flexDirection: 'row', marginTop: 14 },
  student: { borderWidth: 1, borderRadius: 24 },
  overlap: { marginLeft: -20 },
  count: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  countText: { color: '#FFFFFF', fontFamily: 'Montserrat-SemiBold', fontSize: 12 },
  heading: { marginTop: 30, fontFamily: 'ClashDisplay-Semibold', fontSize: 20, lineHeight: 25 },
  description: { marginTop: 8, fontFamily: 'ClashDisplay-Regular', fontSize: 14, lineHeight: 20 },
  sections: { marginTop: 20, gap: 15 },
  section: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  sectionText: { flex: 1, gap: 4 },
  week: { fontFamily: 'ClashDisplay-Medium', fontSize: 12, lineHeight: 15 },
  sectionTitle: { fontFamily: 'ClashDisplay-Medium', fontSize: 16, lineHeight: 20 },
});

export default CoursePlayerScreen;
