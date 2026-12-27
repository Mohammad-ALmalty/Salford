import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { useBookmarks } from '../../hooks/useBookmarks';
import { useUI } from '../../theme/ThemeProvider';
import { BookmarkIcon } from '../icons';

const BookmarkButton = ({ courseId }: { courseId: string }) => {
  const ui = useUI();
  const { isSaved, toggle } = useBookmarks();
  const saved = isSaved(courseId);
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={saved ? 'Remove from saved' : 'Save course'}
      accessibilityState={{ selected: saved }}
      hitSlop={6}
      onPress={() => toggle(courseId)}
      style={[styles.circle, { backgroundColor: saved ? ui.primary : '#FFFFFF' }]}
    >
      <BookmarkIcon width={20} height={20} color={saved ? '#FFFFFF' : ui.primary} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  circle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});

export default BookmarkButton;
