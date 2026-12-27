import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';

import Header from '../../components/common/Header';
import StateView from '../../components/common/StateView';
import RadialMenu from '../../components/footer/RadialMenu';
import { useAuth } from '../../hooks/useAuth';
import { useUI } from '../../theme/ThemeProvider';
import { fetchOrdersApi } from '../../api/user.api';

const HistoryScreen = () => {
  const ui = useUI();
  const { user } = useAuth();
  const { data, isLoading, isError, isRefetching, refetch } = useQuery({
    queryKey: ['orders', user?.id],
    queryFn: () => fetchOrdersApi(user!.id),
    enabled: !!user,
  });
  return (
    <View style={[styles.container, { backgroundColor: ui.bg }]}>
      <Header title="Your History" />
      <FlatList
        data={data}
        keyExtractor={order => order._id}
        contentContainerStyle={styles.list}
        refreshing={isRefetching}
        onRefresh={refetch}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: ui.card }]}>
            <View style={styles.row}>
              <Text style={[styles.title, { color: ui.title }]} numberOfLines={2}>{item.courseName}</Text>
              <Text style={[styles.amount, { color: ui.link }]}>{item.amount ? `$${item.amount}` : 'Free'}</Text>
            </View>
            <Text style={[styles.meta, { color: ui.muted }]}>
              {[item.planName, item.paymentMethod, new Date(item.createdAt).toLocaleDateString()].filter(Boolean).join('  •  ')}
            </Text>
            {item.status !== 'completed' && (
              <Text style={[styles.meta, { color: ui.danger }]}>{item.status === 'pending' ? 'Pending' : 'Failed'}</Text>
            )}
          </View>
        )}
        ListEmptyComponent={
          <StateView
            loading={isLoading}
            title={isError ? 'Could not load your history' : 'No purchases yet'}
            message={isError ? 'Check your connection and try again.' : 'Your subscriptions will be listed here.'}
            actionLabel={isError ? 'Try again' : undefined}
            onAction={refetch}
          />
        }
      />
      <RadialMenu />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { paddingHorizontal: 20, paddingTop: 32, paddingBottom: 150, gap: 15 },
  card: { borderRadius: 30, padding: 20, gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  title: { flex: 1, fontFamily: 'ClashDisplay-Semibold', fontSize: 16, lineHeight: 20 },
  amount: { fontFamily: 'ClashDisplay-Semibold', fontSize: 16, lineHeight: 20 },
  meta: { fontFamily: 'ClashDisplay-Medium', fontSize: 12, lineHeight: 15 },
});

export default HistoryScreen;
