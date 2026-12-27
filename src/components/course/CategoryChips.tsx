import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useCategories } from '../../hooks/useCourses';
import { useUI } from '../../theme/ThemeProvider';

type Props = { value?: string; onChange: (category?: string) => void };

const CategoryChips = ({ value, onChange }: Props) => {
  const ui = useUI();
  const categories = useCategories();
  if (!categories.length) return null;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      {[{ id: undefined, label: 'All' }, ...categories].map(({ id, label }) => {
        const active = id === value;
        return (
          <TouchableOpacity
            key={id ?? 'all'}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(id)}
            style={[styles.chip, { backgroundColor: active ? ui.navy : ui.card }]}
          >
            <Text style={[styles.text, { color: active ? '#FFFFFF' : ui.chipText }]}>{label}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flexGrow: 0, marginTop: 25 },
  content: { gap: 12, paddingHorizontal: 20 },
  chip: { height: 37, borderRadius: 30, paddingHorizontal: 15, justifyContent: 'center' },
  text: { fontFamily: 'Montserrat-Medium', fontSize: 14, lineHeight: 18 },
});

export default CategoryChips;
