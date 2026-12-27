import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Header from '../../components/common/Header';
import Button from '../../components/common/Button';
import StateView from '../../components/common/StateView';
import { CheckIcon } from '../../components/icons';
import { useCourse } from '../../hooks/useCourses';
import { useAppConfig } from '../../context/AppConfigContext';
import { useUI } from '../../theme/ThemeProvider';
import { apiErrorMessage } from '../../api/client';
import { Plan } from '../../services/course.service';
import { STACK_ROUTES } from '../../constants/routes';

const PlanCard = ({ plan, selected, onSelect, onSubscribe, buttonLabel }: {
  plan: Plan; selected: boolean; onSelect: () => void; onSubscribe: () => void; buttonLabel: string;
}) => {
  const ui = useUI();
  const title = selected ? '#FFFFFF' : ui.title;
  const secondary = selected ? '#FFFFFF' : ui.muted;
  return (
    <TouchableOpacity
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      activeOpacity={0.9}
      onPress={onSelect}
    >
      <LinearGradient
        colors={selected ? ui.gradient : [ui.card, ui.card]}
        locations={[0.32, 1]}
        start={{ x: 0, y: 0.2 }}
        end={{ x: 1, y: 0.8 }}
        style={styles.card}
      >
        <View style={styles.row}>
          <View style={styles.info}>
            <Text style={[styles.planTitle, { color: title }]}>{plan.title}</Text>
            {!!plan.badgeText && (
              <Text style={[styles.badge, { backgroundColor: ui.accent }]}>{plan.badgeText}</Text>
            )}
            <Text style={[styles.planText, { color: secondary }]}>{plan.description}</Text>
          </View>
          <View style={styles.priceBox}>
            <Text style={[styles.price, { color: selected ? '#FFFFFF' : ui.link }]}>{plan.price}</Text>
            <Text style={[styles.period, { color: title }]}>{plan.period}</Text>
          </View>
        </View>
        {selected && (
          <View style={styles.features}>
            {plan.features.map((feature, i) => (
              <View key={i} style={styles.feature}>
                <View style={styles.check}><CheckIcon width={14} height={14} color="#000000" /></View>
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
            <Button label={buttonLabel} variant="light" fullWidth={false} onPress={onSubscribe} style={styles.subscribe} />
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const SubscriptionScreen = () => {
  const navigation = useNavigation<any>();
  const { courseId } = useRoute<any>().params;
  const { subscription } = useAppConfig();
  const ui = useUI();
  const insets = useSafeAreaInsets();
  const { data: course, isLoading, error, refetch } = useCourse(courseId);
  const [selectedId, setSelectedId] = useState<string>();
  const plans = course?.plans;

  useEffect(() => {
    // الخطة الأخيرة (Premium) مفتوحة افتراضياً كما في Figma
    if (plans?.length && !plans.some(p => p.id === selectedId)) setSelectedId(plans[plans.length - 1].id);
  }, [plans, selectedId]);

  const pay = (planId?: string) => navigation.navigate(STACK_ROUTES.PAYMENT_METHOD, { courseId, planId });

  return (
    <View style={[styles.container, { backgroundColor: ui.bg }]}>
      <Header title={subscription.screenTitle} />
      {!course ? (
        <StateView
          loading={isLoading}
          title="Could not load the plans"
          message={apiErrorMessage(error)}
          actionLabel="Try again"
          onAction={refetch}
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        >
          <Text style={[styles.heading, { color: ui.title }]}>{course.planDescription || subscription.heading}</Text>
          {course.plans.map(plan => (
            <PlanCard
              key={plan.id}
              plan={plan}
              selected={plan.id === selectedId}
              buttonLabel={subscription.buttonLabel}
              onSelect={() => setSelectedId(plan.id)}
              onSubscribe={() => pay(plan.id)}
            />
          ))}
          {!course.plans.length && (
            // كورس مدفوع بدون خطط: شراء مباشر بسعر الكورس
            <View style={[styles.card, { backgroundColor: ui.card }]}>
              <Text style={[styles.planTitle, { color: ui.title }]}>{course.title}</Text>
              <Text style={[styles.price, { color: ui.link }]}>${course.price}</Text>
              <Button label={subscription.buttonLabel} variant="navy" fullWidth={false} onPress={() => pay()} style={styles.subscribe} />
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 32, gap: 15 },
  heading: { fontFamily: 'ClashDisplay-Medium', fontSize: 24, lineHeight: 29, letterSpacing: 0.48, marginBottom: 15 },
  card: { borderRadius: 30, paddingHorizontal: 20, paddingTop: 26, paddingBottom: 22 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  info: { width: '56%', alignItems: 'flex-start' },
  planTitle: { fontFamily: 'ClashDisplay-Medium', fontSize: 22, lineHeight: 27, letterSpacing: 0.44 },
  planText: { fontFamily: 'ClashDisplay-Medium', fontSize: 12, lineHeight: 15, marginTop: 7, textTransform: 'capitalize' },
  badge: {
    fontFamily: 'Montserrat-SemiBold', fontSize: 10, color: '#1B1B1B', paddingHorizontal: 10,
    paddingVertical: 3, borderRadius: 10, overflow: 'hidden', marginTop: 6,
  },
  priceBox: { alignItems: 'flex-end' },
  price: { fontFamily: 'ClashDisplay-Semibold', fontSize: 24, lineHeight: 30 },
  period: { fontFamily: 'ClashDisplay-Regular', fontSize: 14, lineHeight: 20 },
  features: { marginTop: 18, gap: 10 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  check: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  featureText: { flex: 1, color: '#FFFFFF', fontFamily: 'ClashDisplay-Medium', fontSize: 12, lineHeight: 15, textTransform: 'capitalize' },
  subscribe: { marginTop: 10 },
});

export default SubscriptionScreen;
