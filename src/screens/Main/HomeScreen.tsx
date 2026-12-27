import React, { useMemo, useState } from 'react';
import {
  FlatList, Image, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import CourseCard, { CARD_WIDTH } from '../../components/course/CourseCard';
import CategoryChips from '../../components/course/CategoryChips';
import Avatar from '../../components/common/Avatar';
import StateView from '../../components/common/StateView';
import { NotificationButton, useTopSpacing } from '../../components/common/Header';
import { FilterIcon, SearchIcon } from '../../components/icons';
import { useAuth } from '../../hooks/useAuth';
import { useCourses } from '../../hooks/useCourses';
import { useAppConfig } from '../../context/AppConfigContext';
import { useUI } from '../../theme/ThemeProvider';
import { Course } from '../../services/course.service';
import { MAIN_ROUTES, STACK_ROUTES } from '../../constants/routes';

/** المختارة من الداشبورد أولاً، وإن لم يُحدَّد شيء تُستخدم القائمة المرتبة تلقائياً */
const pickSection = (sorted: Course[], flag: 'isTrending' | 'isPopular', limit: number) => {
  const flagged = sorted.filter(c => c[flag]);
  return (flagged.length ? flagged : sorted).slice(0, limit);
};

const Section = ({ title, icon, courses, onSeeAll }: {
  title: string; icon?: React.ReactNode; courses: Course[]; onSeeAll: () => void;
}) => {
  const ui = useUI();
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: ui.title }]} numberOfLines={1}>{title}</Text>
        {icon}
        <TouchableOpacity accessibilityRole="button" hitSlop={10} onPress={onSeeAll} style={styles.seeAll}>
          <Text style={[styles.seeAllText, { color: ui.link }]}>See All</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        horizontal
        data={courses}
        keyExtractor={c => c.id}
        renderItem={({ item }) => <CourseCard course={item} />}
        getItemLayout={(_, index) => ({ length: CARD_WIDTH + 20, offset: (CARD_WIDTH + 20) * index, index })}
        initialNumToRender={3}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.sectionList}
      />
    </View>
  );
};

const HomeScreen = () => {
  const navigation = useNavigation<any>();
  const ui = useUI();
  const { home } = useAppConfig();
  const { user } = useAuth();
  const paddingTop = useTopSpacing(0);
  const [category, setCategory] = useState<string>();
  const [query, setQuery] = useState('');

  const { courses: byRating, isLoading, isError, isRefetching, refresh } = useCourses({ category, sortBy: 'rating' });
  const { courses: byPopularity } = useCourses({ category, sortBy: 'popular' });
  const trending = useMemo(() => pickSection(byRating, 'isTrending', home.sectionLimit), [byRating, home.sectionLimit]);
  const popular = useMemo(() => pickSection(byPopularity, 'isPopular', home.sectionLimit), [byPopularity, home.sectionLimit]);

  const search = (params: object = {}) =>
    navigation.navigate(STACK_ROUTES.SEARCH_RESULTS, { query, category, ...params });

  return (
    <View style={[styles.container, { backgroundColor: ui.bg, paddingTop }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refresh} tintColor={ui.primary} colors={[ui.primary]} />}
      >
        <View style={styles.header}>
          <Text style={[styles.greeting, { color: ui.title }]} numberOfLines={1}>
            {home.greeting}, {user?.displayName.split(' ')[0]}
          </Text>
          <NotificationButton />
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Profile"
            onPress={() => navigation.navigate(MAIN_ROUTES.PROFILE)}
          >
            <Avatar uri={user?.photoURL} name={user?.displayName} size={40} />
          </TouchableOpacity>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroRow}>
            <Text style={[styles.heroLight, { color: ui.title }]} numberOfLines={1} adjustsFontSizeToFit>{home.heroLight}</Text>
            <Image source={require('../../assets/figma/cap.png')} style={styles.cap} />
          </View>
          <Text style={[styles.heroBold, { color: ui.title }]} numberOfLines={1} adjustsFontSizeToFit>{home.heroBold}</Text>
        </View>

        <View style={[styles.search, { backgroundColor: ui.card }]}>
          <SearchIcon width={20} height={20} color={ui.placeholder} />
          <TextInput
            style={[styles.searchInput, { color: ui.title }]}
            placeholder={home.searchPlaceholder}
            placeholderTextColor={ui.placeholder}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            onSubmitEditing={() => search()}
          />
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Search and filter courses"
            style={[styles.filter, { backgroundColor: ui.card, borderColor: ui.accent }]}
            onPress={() => search({ openFilters: true })}
          >
            <FilterIcon width={24} height={24} color={ui.link} />
          </TouchableOpacity>
        </View>

        <CategoryChips value={category} onChange={setCategory} />

        {isLoading || isError || !byRating.length ? (
          <StateView
            loading={isLoading}
            title={isError ? 'Could not load courses' : 'No courses here yet'}
            message={isError ? 'Check your connection and try again.' : undefined}
            actionLabel={isError ? 'Try again' : undefined}
            onAction={refresh}
          />
        ) : (
          <>
            {home.showTrending && (
              <Section
                title={home.trendingTitle}
                icon={<Image source={require('../../assets/figma/fire.png')} style={styles.fire} />}
                courses={trending}
                onSeeAll={() => search({ query: '', sortBy: 'rating' })}
              />
            )}
            {home.showPopular && (
              <Section
                title={home.popularTitle}
                courses={popular}
                onSeeAll={() => search({ query: '', sortBy: 'popular' })}
              />
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: 24, paddingBottom: 150 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 15, paddingHorizontal: 20 },
  greeting: { flex: 1, fontFamily: 'Montserrat-Bold', fontSize: 18, lineHeight: 22, letterSpacing: 0.36 },
  hero: { paddingHorizontal: 20, marginTop: 45 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroLight: { flexShrink: 1, fontFamily: 'ClashDisplay-Extralight', fontSize: 42, lineHeight: 50 },
  heroBold: { fontFamily: 'ClashDisplay-Semibold', fontSize: 42, lineHeight: 50 },
  cap: { width: 50, height: 50 },
  search: {
    height: 50, borderRadius: 30, marginHorizontal: 20, marginTop: 30, paddingLeft: 16,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  searchInput: { flex: 1, height: '100%', padding: 0, fontFamily: 'Montserrat-Regular', fontSize: 14 },
  filter: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  section: { marginTop: 38 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 20, marginBottom: 20 },
  sectionTitle: { flexShrink: 1, fontFamily: 'ClashDisplay-Semibold', fontSize: 24, lineHeight: 30, letterSpacing: 0.48 },
  fire: { width: 32, height: 32 },
  seeAll: { marginLeft: 'auto' },
  seeAllText: { fontFamily: 'ClashDisplay-Medium', fontSize: 14, lineHeight: 18 },
  sectionList: { paddingHorizontal: 20, gap: 20 },
});

export default HomeScreen;
