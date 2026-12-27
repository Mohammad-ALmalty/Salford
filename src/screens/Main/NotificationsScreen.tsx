import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import Header from '../../components/common/Header';
import StateView from '../../components/common/StateView';
import RadialMenu from '../../components/footer/RadialMenu';
import { useNotifications } from '../../hooks/useNotifications';
import { useUI } from '../../theme/ThemeProvider';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

const NotificationsScreen = () => {
  const ui = useUI();
  const { notifications, unreadCount, isLoading, isError, isRefetching, refresh, markRead } = useNotifications();
  return (
    <View style={[styles.container, { backgroundColor: ui.bg }]}>
      <Header title="Notifications" showNotification={false} />
      <FlatList
        data={notifications}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshing={isRefetching}
        onRefresh={refresh}
        ListHeaderComponent={unreadCount > 0 ? (
          <TouchableOpacity
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => markRead(notifications.filter(n => n.isUnread).map(n => n.id))}
          >
            <Text style={[styles.markAll, { color: ui.link }]}>Mark all as read</Text>
          </TouchableOpacity>
        ) : null}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.85}
            accessibilityLabel={`${item.isUnread ? 'Unread. ' : ''}${item.title}. ${item.message}`}
            onPress={() => item.isUnread && markRead([item.id])}
            style={[styles.card, { backgroundColor: ui.card }]}
          >
            <View style={styles.row}>
              {item.isUnread && <View style={styles.dot} />}
              <Text style={[styles.title, { color: ui.title }]}>{item.title}</Text>
              <Text style={[styles.date, { color: ui.muted }]}>{formatDate(item.date)}</Text>
            </View>
            <Text style={[styles.message, { color: ui.body }]}>{item.message}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <StateView
            loading={isLoading}
            title={isError ? 'Could not load notifications' : 'No notifications yet'}
            message={isError ? 'Check your connection and try again.' : undefined}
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
  list: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 150, gap: 12 },
  markAll: { alignSelf: 'flex-end', fontFamily: 'Montserrat-SemiBold', fontSize: 14 },
  card: { borderRadius: 24, padding: 18, gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#F15555' },
  title: { flex: 1, fontFamily: 'ClashDisplay-Semibold', fontSize: 16, lineHeight: 20 },
  date: { fontFamily: 'Montserrat-Regular', fontSize: 12 },
  message: { fontFamily: 'Montserrat-Regular', fontSize: 14, lineHeight: 20 },
});

export default NotificationsScreen;
