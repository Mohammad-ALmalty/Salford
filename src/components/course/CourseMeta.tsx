import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useUI } from '../../theme/ThemeProvider';
import { BookIcon } from '../icons';

/** صف "48 Lessons • 25 Chapters" */
const CourseMeta = ({ items, right }: { items: string[]; right?: string }) => {
  const ui = useUI();
  return (
    <View style={styles.row}>
      <BookIcon width={20} height={19} color={ui.muted} />
      {items.map((item, i) => (
        <React.Fragment key={item}>
          {i > 0 && <View style={[styles.dot, { backgroundColor: ui.muted }]} />}
          <Text style={[styles.text, { color: ui.muted }]}>{item}</Text>
        </React.Fragment>
      ))}
      {!!right && <Text style={[styles.text, styles.right, { color: ui.muted }]}>{right}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  text: { fontFamily: 'ClashDisplay-Medium', fontSize: 12, lineHeight: 15 },
  right: { marginLeft: 'auto' },
});

export default CourseMeta;
