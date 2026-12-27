import React, { useState } from 'react';
import {
  Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import KeyboardView from '../../components/common/KeyboardView';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';

import Header from '../../components/common/Header';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { CalendarIcon, CardIcon, UserIcon } from '../../components/icons';
import VisaIcon from '../../assets/Payment/Vector.svg';
import { useAuth } from '../../hooks/useAuth';
import { useAppConfig } from '../../context/AppConfigContext';
import { useUI } from '../../theme/ThemeProvider';
import { createOrderApi } from '../../api/user.api';
import { apiErrorMessage } from '../../api/client';
import { cardErrors, formatCardNumber, formatExpiry } from '../../utils/card';

const LOGOS: Record<string, React.ReactNode> = {
  visa: <VisaIcon width={56} height={25} />,
  paypal: <Image source={require('../../assets/figma/paypal.png')} style={{ width: 92, height: 32 }} resizeMode="contain" />,
  gpay: <Image source={require('../../assets/figma/gpay.png')} style={{ width: 63, height: 63 }} resizeMode="contain" />,
};

const PaymentMethodScreen = () => {
  const navigation = useNavigation<any>();
  const { courseId, planId } = useRoute<any>().params;
  const queryClient = useQueryClient();
  const ui = useUI();
  const insets = useSafeAreaInsets();
  const { payment } = useAppConfig();
  const { user, refreshRecord } = useAuth();

  const methods = payment.methods.filter(m => m.enabled);
  const [methodId, setMethodId] = useState(methods[0]?.id);
  const method = methods.find(m => m.id === methodId) ?? methods[0];
  const isCard = method?.id === 'visa';
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [showErrors, setShowErrors] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const errors = isCard ? cardErrors(card) : {};

  // بيانات البطاقة لا تُرسل للسيرفر ولا تُحفظ. يجب ربط بوابة دفع (Stripe مثلاً) قبل التحصيل الفعلي
  const pay = async () => {
    setShowErrors(true);
    if (!user || !method || Object.keys(errors).length) return;
    setLoading(true);
    setError('');
    try {
      await createOrderApi({ firebaseUid: user.id, courseId, planId, paymentMethod: method.label });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['course', courseId] });
      await refreshRecord();
      setSuccess(true);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const goToCourses = () => {
    setSuccess(false);
    navigation.reset({ index: 0, routes: [{ name: 'Main', params: { screen: 'Courses' } }] });
  };

  const field = (key: keyof typeof card, format = (v: string) => v) => ({
    value: card[key],
    onChangeText: (value: string) => setCard(old => ({ ...old, [key]: format(value) })),
    error: showErrors ? errors[key] : undefined,
  });

  return (
    <KeyboardView
      style={[styles.container, { backgroundColor: ui.bg }]}
    >
      <Header title={payment.screenTitle} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
      >
        <Text style={[styles.title, { color: ui.title }]}>{payment.title}</Text>
        <Text style={[styles.subtitle, { color: ui.body }]}>{payment.subtitle}</Text>

        <Text style={[styles.typeLabel, { color: ui.muted }]}>Payment Type</Text>
        <View style={styles.methods}>
          {methods.map(m => {
            const active = m.id === method?.id;
            return (
              <TouchableOpacity
                key={m.id}
                accessibilityRole="radio"
                accessibilityLabel={m.label}
                accessibilityState={{ checked: active }}
                onPress={() => setMethodId(m.id)}
                style={styles.method}
              >
                <View style={[styles.radio, { backgroundColor: active ? ui.navy : '#CDD2CF' }]}>
                  <View style={styles.radioInner} />
                </View>
                {LOGOS[m.id] ?? <Text style={[styles.methodText, { color: ui.title }]}>{m.label}</Text>}
              </TouchableOpacity>
            );
          })}
        </View>

        {isCard && (
          <View style={styles.form}>
            <Input
              placeholder="Enter Card Number"
              keyboardType="number-pad"
              autoComplete="cc-number"
              leftIcon={<CardIcon width={22} height={22} color={ui.icon} />}
              {...field('number', formatCardNumber)}
            />
            <Input
              placeholder="Enter Card Holder Name"
              autoCapitalize="words"
              leftIcon={<UserIcon width={22} height={22} color={ui.icon} />}
              {...field('name')}
            />
            <Input
              placeholder="Enter Expiry Date"
              keyboardType="number-pad"
              autoComplete="cc-exp"
              leftIcon={<CalendarIcon width={16} height={16} color={ui.icon} style={styles.smallIcon} />}
              {...field('expiry', formatExpiry)}
            />
            <Input
              placeholder="Enter CVV"
              keyboardType="number-pad"
              autoComplete="cc-csc"
              maxLength={4}
              secureTextEntry
              leftIcon={<CalendarIcon width={16} height={16} color={ui.icon} style={styles.smallIcon} />}
              {...field('cvv', v => v.replace(/\D/g, ''))}
            />
          </View>
        )}

        {!!error && <Text accessibilityLiveRegion="polite" style={[styles.error, { color: ui.danger }]}>{error}</Text>}
        <Button label={payment.buttonLabel} loading={loading} onPress={pay} style={styles.submit} />
      </ScrollView>

      <Modal visible={success} transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={goToCourses}>
        <View style={styles.overlay}>
          <View style={[styles.dialog, { backgroundColor: ui.card }]}>
            <Image source={require('../../assets/figma/success.png')} style={styles.successIcon} />
            <Text style={[styles.successText, { color: ui.title }]}>{payment.successMessage}</Text>
            <Button label={payment.successButton} variant="navy" fullWidth={false} onPress={goToCourses} style={styles.successButton} />
          </View>
        </View>
      </Modal>
    </KeyboardView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 32 },
  title: { fontFamily: 'ClashDisplay-Semibold', fontSize: 24, lineHeight: 29 },
  subtitle: { marginTop: 8, fontFamily: 'ClashDisplay-Regular', fontSize: 14, lineHeight: 18 },
  typeLabel: { marginTop: 30, fontFamily: 'Montserrat-SemiBold', fontSize: 16, lineHeight: 20 },
  methods: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 24, minHeight: 63, marginTop: 4 },
  method: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 },
  methodText: { fontFamily: 'Montserrat-SemiBold', fontSize: 14 },
  radio: { width: 13, height: 13, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  radioInner: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFFFFF' },
  form: { gap: 20, marginTop: 30 },
  smallIcon: { marginHorizontal: 3 },
  error: { marginTop: 16, textAlign: 'center', fontFamily: 'Montserrat-Medium', fontSize: 14 },
  submit: { marginTop: 30 },
  overlay: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.7)' },
  dialog: { borderRadius: 30, alignItems: 'center', paddingVertical: 53, paddingHorizontal: 28 },
  successIcon: { width: 84, height: 84 },
  successText: { marginTop: 20, textAlign: 'center', fontFamily: 'ClashDisplay-Medium', fontSize: 18, lineHeight: 25 },
  successButton: { alignSelf: 'center', marginTop: 25 },
});

export default PaymentMethodScreen;
