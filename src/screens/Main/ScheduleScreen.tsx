// src/screens/main/ScheduleScreen.tsx

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Modal,
  Pressable,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import Header  from '../../components/common/Header';
import Avatar  from '../../components/common/Avatar';
import Button  from '../../components/common/Button';
import Badge   from '../../components/common/Badge';

import { toDayKey, useSchedule } from '../../hooks/useSchedule';
import { useMyCourses } from '../../hooks/useMyCourses';
import { useTheme }    from '../../theme/ThemeProvider';
import { STACK_ROUTES, MAIN_ROUTES } from '../../constants/routes';
import { spacing } from '../../constants/spacing';

// ─── Types ────────────────────────────────────────────────────────────────────

type DayItem = {
  date:      string;   // 'YYYY-MM-DD'
  dayName:   string;   // 'السبت'
  dayNumber: string;   // '14'
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getDaysOfWeek = (): DayItem[] => {
  const days    = [];
  const today   = new Date();
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let i = -3; i <= 10; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    days.push({
      date:      toDayKey(date),
      dayName:   dayNames[date.getDay()],
      dayNumber: date.getDate().toString(),
    });
  }
  return days;
};

const formatDuration = (minutes: number): string => {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h} hour`;
};

const formatTime = (isoDate: string): string => {
  const date = new Date(isoDate);
  return date.toLocaleTimeString('en-US', {
    hour:   '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

// ─── Day Pill ─────────────────────────────────────────────────────────────────

type DayPillProps = {
  day:        DayItem;
  isSelected: boolean;
  isToday:    boolean;
  onPress:    () => void;
};

const DayPill = ({ day, isSelected, isToday, onPress }: DayPillProps) => {
  const { theme }  = useTheme();
  const scaleAnim  = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue:         0.92,
      friction:        8,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue:         1,
      friction:        5,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
        style={[
          styles.dayPill,
          {
            backgroundColor: isSelected
              ? theme.colors.primary
              : theme.colors.background.secondary,
            borderColor: isToday && !isSelected
              ? theme.colors.primary
              : 'transparent',
            borderWidth: isToday && !isSelected ? 1.5 : 0,
          },
        ]}
      >
        <Text
          style={[
            styles.dayName,
            {
              color: isSelected
                ? theme.colors.text.inverse
                : theme.colors.text.secondary,
            },
          ]}
        >
          {day.dayName}
        </Text>

        <Text
          style={[
            styles.dayNumber,
            {
              color: isSelected
                ? theme.colors.text.inverse
                : theme.colors.text.primary,
            },
          ]}
        >
          {day.dayNumber}
        </Text>

        {/* نقطة اليوم الحالي */}
        {isToday && (
          <View
            style={[
              styles.todayDot,
              {
                backgroundColor: isSelected
                  ? theme.colors.text.inverse
                  : theme.colors.primary,
              },
            ]}
          />
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── Schedule Item ────────────────────────────────────────────────────────────

type ScheduleItemProps = {
  item:           any;
  onPress:        () => void;
  onComplete:     () => void;
};

const ScheduleItem = ({ item, onPress, onComplete }: ScheduleItemProps) => {
  const { theme }      = useTheme();
  const checkAnim      = useRef(new Animated.Value(item.completed ? 1 : 0)).current;
  const strikeAnim     = useRef(new Animated.Value(item.completed ? 1 : 0)).current;

  const handleComplete = () => {
    if (item.completed) return;

    Animated.parallel([
      Animated.spring(checkAnim, {
        toValue:         1,
        friction:        4,
        useNativeDriver: false,
      }),
      Animated.timing(strikeAnim, {
        toValue:         1,
        duration:        300,
        useNativeDriver: false,
      }),
    ]).start();

    onComplete();
  };

  const checkColor = checkAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [theme.colors.border.light, theme.colors.primary],
  });

  const strikeWidth = strikeAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[
        styles.scheduleItem,
        {
          backgroundColor: theme.colors.background.secondary,
          borderLeftColor: item.completed
            ? theme.colors.border.light
            : theme.colors.primary,
        },
      ]}
    >
      {/* ── Time column ── */}
      <View style={styles.timeColumn}>
        <Text style={[styles.timeText, { color: theme.colors.text.secondary }]}>
          {formatTime(item.date)}
        </Text>
        <Text style={[styles.durationText, { color: theme.colors.text.tertiary }]}>
          {formatDuration(item.duration)}
        </Text>
      </View>

      {/* ── Content ── */}
      <View style={styles.itemContent}>

        {/* Category badge */}
        <Badge
          label={item.category ?? 'Course'}
          variant="category"
          size="sm"
        />

        {/* Title مع strikethrough عند الإنجاز */}
        <View>
          <Text
            style={[
              styles.itemTitle,
              {
                color: item.completed
                  ? theme.colors.text.tertiary
                  : theme.colors.text.primary,
              },
            ]}
            numberOfLines={2}
          >
            {item.title}
          </Text>

          {/* خط شطب متحرك */}
          <Animated.View
            style={[
              styles.strikeThrough,
              {
                width:           strikeWidth,
                backgroundColor: theme.colors.text.tertiary,
              },
            ]}
          />
        </View>

        {/* Instructor row */}
        <View style={styles.instructorRow}>
          <Avatar name={item.instructor ?? 'M'} size={32} />
          <Text style={[styles.instructorName, { color: theme.colors.text.secondary }]}>
            {item.instructor ?? 'Instructor'}
          </Text>
        </View>

      </View>

      {/* ── Check button ── */}
      <TouchableOpacity
        onPress={handleComplete}
        style={styles.checkWrapper}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Animated.View
          style={[
            styles.checkCircle,
            {
              borderColor:     checkColor,
              backgroundColor: item.completed
                ? theme.colors.primary
                : 'transparent',
            },
          ]}
        >
          {item.completed && (
            <View style={styles.checkMark}>
              <View style={[styles.checkLeft,  { backgroundColor: theme.colors.text.inverse }]} />
              <View style={[styles.checkRight, { backgroundColor: theme.colors.text.inverse }]} />
            </View>
          )}
        </Animated.View>
      </TouchableOpacity>

    </TouchableOpacity>
  );
};

// ─── Empty State ──────────────────────────────────────────────────────────────

const EmptyState = ({ onAdd }: { onAdd: () => void }) => {
  const { theme } = useTheme();

  return (
    <View style={styles.emptyContainer}>

      {/* أيقونة تقويم مبسطة */}
      <View style={[styles.emptyIcon, { borderColor: theme.colors.border.light }]}>
        <View style={[styles.emptyIconHeader, { backgroundColor: theme.colors.primary }]} />
        <View style={styles.emptyIconGrid}>
          {[...Array(6)].map((_, i) => (
            <View
              key={i}
              style={[styles.emptyIconDot, { backgroundColor: theme.colors.border.light }]}
            />
          ))}
        </View>
      </View>

      <Text style={[styles.emptyTitle, { color: theme.colors.text.primary }]}>
        No schedule for today
      </Text>

      <Text style={[styles.emptySubtitle, { color: theme.colors.text.secondary }]}>
        Add a course to your schedule and start your learning journey
      </Text>

      <TouchableOpacity
        style={[styles.emptyBtn, { backgroundColor: theme.colors.primary }]}
        onPress={onAdd}
      >
        <Text style={[styles.emptyBtnText, { color: theme.colors.text.inverse }]}>
          Add Course
        </Text>
      </TouchableOpacity>

    </View>
  );
};

// ─── Progress Summary ─────────────────────────────────────────────────────────

const ProgressSummary = ({ total, completed }: { total: number; completed: number }) => {
  const { theme }   = useTheme();
  const percentage  = total > 0 ? Math.round((completed / total) * 100) : 0;
  const progressAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(progressAnim, {
      toValue:         percentage / 100,
      duration:        600,
      useNativeDriver: false,
    }).start();
  }, [percentage, progressAnim]);

  const progressWidth = progressAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.progressCard, { backgroundColor: theme.colors.background.secondary }]}>

      <View style={styles.progressRow}>
        <View>
          <Text style={[styles.progressTitle, { color: theme.colors.text.primary }]}>
            Today's Progress
          </Text>
          <Text style={[styles.progressSubtitle, { color: theme.colors.text.secondary }]}>
            {completed} of {total} courses
          </Text>
        </View>

        <Text style={[styles.progressPercent, { color: theme.colors.primary }]}>
          {percentage}%
        </Text>
      </View>

      {/* Progress bar */}
      <View style={[styles.progressBarBg, { backgroundColor: theme.colors.background.tertiary }]}>
        <Animated.View
          style={[
            styles.progressBarFill,
            {
              width:           progressWidth,
              backgroundColor: theme.colors.primary,
            },
          ]}
        />
      </View>

    </View>
  );
};

// ─── ScheduleScreen ───────────────────────────────────────────────────────────

const ScheduleScreen = () => {
  const navigation  = useNavigation<any>();
  const { theme, ui } = useTheme();
  const days        = getDaysOfWeek();
  const today       = toDayKey(new Date());

  const {
    dayItems,
    isLoading,
    selected,
    setSelected,
    markComplete,
    addToSchedule,
  } = useSchedule();
  const { courses: myCourses } = useMyCourses();
  const [picking, setPicking] = useState(false);

  const completedCount = dayItems.filter(i => i.completed).length;

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background.primary }]}>

      {/* ── Header ── */}
      <Header
        title="My Schedule"
        onBackPress={() => navigation.navigate(MAIN_ROUTES.HOME)}
      />

      {/* ── Days horizontal strip ── */}
      <FlatList
        data={days}
        horizontal
        style={styles.daysList}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.date}
        contentContainerStyle={styles.daysStrip}
        renderItem={({ item }) => (
          <DayPill
            day={item}
            isSelected={selected === item.date}
            isToday={item.date === today}
            onPress={() => setSelected(item.date)}
          />
        )}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 150 },
        ]}
      >

        {/* ── Progress summary ── */}
        {dayItems.length > 0 && (
          <View style={{ paddingHorizontal: theme.spacing.xl }}>
            <ProgressSummary
              total={dayItems.length}
              completed={completedCount}
            />
          </View>
        )}

        {/* ── Schedule list ── */}
        <View style={styles.listWrapper}>
          {isLoading ? (
            // Loading skeletons
            [1, 2, 3].map((i) => (
              <View
                key={i}
                style={[
                  styles.skeletonItem,
                  { backgroundColor: theme.colors.background.secondary },
                ]}
              />
            ))
          ) : dayItems.length === 0 ? (
            <EmptyState
              onAdd={() => setPicking(true)}
            />
          ) : (
            dayItems.map((item) => (
              <ScheduleItem
                key={item.id}
                item={item}
                onPress={() => navigation.navigate(
                  STACK_ROUTES.COURSE_DETAIL as any,
                  { courseId: item.courseId }
                )}
                onComplete={() => markComplete(item.id)}
              />
            ))
          )}
          {dayItems.length > 0 && (
            <Button label="Add Course" variant="navy" fullWidth={false} style={styles.addMore} onPress={() => setPicking(true)} />
          )}
        </View>

      </ScrollView>

      <Modal
        visible={picking}
        transparent
        statusBarTranslucent
        navigationBarTranslucent
        animationType="fade"
        onRequestClose={() => setPicking(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setPicking(false)}>
          <Pressable style={[styles.dialog, { backgroundColor: ui.card }]}>
            <Text style={[styles.dialogTitle, { color: ui.title }]}>Add to this day</Text>
            {myCourses.length ? (
              <ScrollView>
                {myCourses.map(course => (
                  <TouchableOpacity
                    key={course.id}
                    accessibilityRole="button"
                    style={[styles.pick, { borderColor: ui.track }]}
                    onPress={() => {
                      setPicking(false);
                      addToSchedule(course);
                    }}
                  >
                    <Text style={[styles.pickText, { color: ui.title }]}>{course.title}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            ) : (
              <>
                <Text style={[styles.pickText, { color: ui.muted }]}>Join a course first, then add it here.</Text>
                <Button
                  label="Browse courses"
                  variant="navy"
                  fullWidth={false}
                  onPress={() => {
                    setPicking(false);
                    navigation.navigate(MAIN_ROUTES.HOME);
                  }}
                />
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  daysList: { flexGrow: 0 },
  addMore: { alignSelf: 'center', marginTop: 8 },
  overlay: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.7)' },
  dialog: { borderRadius: 30, padding: 24, gap: 14, maxHeight: '70%' },
  dialogTitle: { fontFamily: 'ClashDisplay-Semibold', fontSize: 20 },
  pick: { borderBottomWidth: 1, paddingVertical: 16 },
  pickText: { fontFamily: 'ClashDisplay-Medium', fontSize: 16, lineHeight: 20 },


  screen: {
    flex: 1,
  },

  // Days strip
  daysStrip: {
    paddingHorizontal: spacing.xl,
    paddingVertical:   spacing.md,
    gap:               spacing.sm,
  },

  dayPill: {
    width:          56,
    paddingVertical: spacing.sm,
    borderRadius:   16,
    alignItems:     'center',
    gap:            4,
  },

  dayName: {
    fontSize:   11,
    fontFamily: 'Montserrat-Medium',
  },

  dayNumber: {
    fontSize:   18,
    fontFamily: 'ClashDisplay-Semibold',
  },

  todayDot: {
    width:        5,
    height:       5,
    borderRadius: 2.5,
    marginTop:    2,
  },

  // Scroll
  scrollContent: {
    paddingTop: spacing.md,
    gap:        spacing.lg,
  },

  listWrapper: {
    paddingHorizontal: spacing.xl,
    gap:               spacing.md,
  },

  // Schedule item
  scheduleItem: {
    flexDirection: 'row',
    borderRadius:  16,
    overflow:      'hidden',
    borderLeftWidth: 4,
    padding:       spacing.md,
    gap:           spacing.md,
  },

  timeColumn: {
    width:          56,
    alignItems:     'center',
    justifyContent: 'flex-start',
    paddingTop:     spacing.xs,
    gap:            4,
  },

  timeText: {
    fontSize:   12,
    fontFamily: 'ClashDisplay-Semibold',
    textAlign:  'center',
  },

  durationText: {
    fontSize:  10,
    textAlign: 'center',
  },

  itemContent: {
    flex: 1,
    gap:  spacing.xs,
  },

  itemTitle: {
    fontSize:   15,
    fontFamily: 'ClashDisplay-Semibold',
    lineHeight: 22,
  },

  strikeThrough: {
    position: 'absolute',
    height:   1.5,
    top:      '50%',
  },

  instructorRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           spacing.xs,
    marginTop:     spacing.xs,
  },

  instructorName: {
    fontSize:   12,
    fontFamily: 'Montserrat-Medium',
  },

  // Check button
  checkWrapper: {
    justifyContent: 'center',
    alignItems:     'center',
  },

  checkCircle: {
    width:        28,
    height:       28,
    borderRadius: 14,
    borderWidth:  2,
    alignItems:   'center',
    justifyContent: 'center',
  },

  checkMark: {
    width:    14,
    height:   14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkLeft: {
    position:     'absolute',
    width:        5,
    height:       1.5,
    borderRadius: 1,
    left:         1,
    bottom:       4,
    transform:    [{ rotate: '45deg' }],
  },

  checkRight: {
    position:     'absolute',
    width:        9,
    height:       1.5,
    borderRadius: 1,
    right:        0,
    bottom:       5,
    transform:    [{ rotate: '-45deg' }],
  },

  // Progress card
  progressCard: {
    borderRadius: 16,
    padding:      spacing.lg,
    gap:          spacing.md,
  },

  progressRow: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
  },

  progressTitle: {
    fontSize:   16,
    fontFamily: 'ClashDisplay-Semibold',
  },

  progressSubtitle: {
    fontSize:  12,
    marginTop: 2,
  },

  progressPercent: {
    fontSize:   28,
    fontFamily: 'ClashDisplay-Semibold',
  },

  progressBarBg: {
    height:       8,
    borderRadius: 4,
    overflow:     'hidden',
  },

  progressBarFill: {
    height:       8,
    borderRadius: 4,
  },

  // Empty state
  emptyContainer: {
    alignItems:  'center',
    paddingTop:  spacing.huge,
    gap:         spacing.md,
  },

  emptyIcon: {
    width:        80,
    height:       80,
    borderRadius: 16,
    borderWidth:  2,
    overflow:     'hidden',
    marginBottom: spacing.md,
  },

  emptyIconHeader: {
    height: 20,
  },

  emptyIconGrid: {
    flexDirection: 'row',
    flexWrap:      'wrap',
    padding:       spacing.sm,
    gap:           spacing.xs,
  },

  emptyIconDot: {
    width:        16,
    height:       16,
    borderRadius: 4,
  },

  emptyTitle: {
    fontSize:   18,
    fontFamily: 'ClashDisplay-Semibold',
    textAlign:  'center',
  },

  emptySubtitle: {
    fontSize:  13,
    textAlign: 'center',
    lineHeight: 20,
  },

  emptyBtn: {
    marginTop:         spacing.md,
    paddingHorizontal: spacing.xxl,
    paddingVertical:   spacing.md,
    borderRadius:      30,
  },

  emptyBtnText: {
    fontSize:   14,
    fontFamily: 'ClashDisplay-Semibold',
  },

  // Skeleton
  skeletonItem: {
    height:       100,
    borderRadius: 16,
  },
});

export default ScheduleScreen;