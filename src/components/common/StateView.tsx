import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useUI } from '../../theme/ThemeProvider';
import Button from './Button';

type Props = {
  loading?: boolean;
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
};

/** حالة موحّدة للتحميل والخطأ والقوائم الفارغة */
const StateView = ({ loading, title, message, actionLabel, onAction }: Props) => {
  const ui = useUI();
  if (loading) return <View style={styles.box}><ActivityIndicator size="large" color={ui.primary} /></View>;
  return (
    <View style={styles.box}>
      {!!title && <Text style={[styles.title, { color: ui.title }]}>{title}</Text>}
      {!!message && <Text style={[styles.message, { color: ui.muted }]}>{message}</Text>}
      {actionLabel && onAction && (
        <Button label={actionLabel} variant="navy" fullWidth={false} onPress={onAction} style={styles.action} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  box: { paddingVertical: 60, paddingHorizontal: 30, alignItems: 'center', gap: 8 },
  title: { fontFamily: 'ClashDisplay-Semibold', fontSize: 18, textAlign: 'center' },
  message: { fontFamily: 'Montserrat-Medium', fontSize: 14, lineHeight: 20, textAlign: 'center' },
  action: { alignSelf: 'center', marginTop: 12 },
});

export default StateView;
