import React, { useDeferredValue, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRoute } from '@react-navigation/native';

import CourseCard from '../../components/course/CourseCard';
import CategoryChips from '../../components/course/CategoryChips';
import StateView from '../../components/common/StateView';
import { useTopSpacing } from '../../components/common/Header';
import RadialMenu from '../../components/footer/RadialMenu';
import { FilterIcon, SearchIcon } from '../../components/icons';
import { CourseFilters, useCourses } from '../../hooks/useCourses';
import { useAppConfig } from '../../context/AppConfigContext';
import { useUI } from '../../theme/ThemeProvider';

const SORTS = [['rating', 'Top rated'], ['popular', 'Most popular'], ['newest', 'Newest'], ['price', 'Lowest price']] as const;
const PRICES = [['all', 'Any price'], ['free', 'Free'], ['paid', 'Paid']] as const;

const Options = <T extends string>({ options, value, onChange }: {
  options: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void;
}) => {
  const ui = useUI();
  return (
    <View style={styles.options}>
      {options.map(([id, label]) => (
        <TouchableOpacity
          key={id}
          accessibilityRole="radio"
          accessibilityState={{ checked: id === value }}
          onPress={() => onChange(id)}
          style={[styles.option, { borderColor: id === value ? ui.primary : ui.track }]}
        >
          <Text style={[styles.optionText, { color: id === value ? ui.link : ui.muted }]}>{label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const SearchResultsScreen = () => {
  const ui = useUI();
  const { home } = useAppConfig();
  const params = useRoute<any>().params ?? {};
  const paddingTop = useTopSpacing(24);
  const [query, setQuery] = useState<string>(params.query ?? '');
  const [category, setCategory] = useState<string | undefined>(params.category);
  const [sortBy, setSortBy] = useState<NonNullable<CourseFilters['sortBy']>>(params.sortBy ?? 'rating');
  const [price, setPrice] = useState<NonNullable<CourseFilters['price']>>('all');
  const [showFilters, setShowFilters] = useState<boolean>(!!params.openFilters);

  const { courses, isLoading, isError, isRefetching, refresh } = useCourses({
    query: useDeferredValue(query), category, sortBy, price,
  });

  return (
    <View style={[styles.container, { backgroundColor: ui.bg }]}>
      <View style={[styles.search, { backgroundColor: ui.card, marginTop: paddingTop }]}>
        <SearchIcon width={20} height={20} color={ui.placeholder} />
        <TextInput
          style={[styles.input, { color: ui.title }]}
          placeholder={home.searchPlaceholder}
          placeholderTextColor={ui.placeholder}
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Filters"
          accessibilityState={{ expanded: showFilters }}
          style={[styles.filter, { backgroundColor: ui.card, borderColor: ui.accent }]}
          onPress={() => setShowFilters(value => !value)}
        >
          <FilterIcon width={24} height={24} color={ui.link} />
        </TouchableOpacity>
      </View>

      {showFilters && (
        <View style={styles.filters}>
          <CategoryChips value={category} onChange={setCategory} />
          <Options options={SORTS} value={sortBy} onChange={setSortBy} />
          <Options options={PRICES} value={price} onChange={setPrice} />
        </View>
      )}

      <FlatList
        data={courses}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <CourseCard course={item} fullWidth />}
        contentContainerStyle={styles.list}
        initialNumToRender={4}
        windowSize={7}
        refreshing={isRefetching}
        onRefresh={refresh}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <StateView
            loading={isLoading}
            title={isError ? 'Could not load courses' : 'No results found'}
            message={isError ? 'Check your connection and try again.' : 'Try another search or change the filters.'}
            actionLabel={isError ? 'Try again' : undefined}
            onAction={refresh}
          />
        }
      />
      <RadialMenu />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  search: {
    height: 50, borderRadius: 30, marginHorizontal: 20, paddingLeft: 16,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  input: { flex: 1, height: '100%', padding: 0, fontFamily: 'Montserrat-Regular', fontSize: 14 },
  filter: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  filters: { gap: 12 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 20 },
  option: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8 },
  optionText: { fontFamily: 'Montserrat-Medium', fontSize: 12 },
  list: { paddingHorizontal: 20, paddingTop: 30, paddingBottom: 150, gap: 22 },
});

export default SearchResultsScreen;
