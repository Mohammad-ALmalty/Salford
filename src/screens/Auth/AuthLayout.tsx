import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import KeyboardView from '../../components/common/KeyboardView';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUI } from '../../theme/ThemeProvider';

type Props = {
  title: string;
  subtitle: string;
  error?: string | null;
  footerText: string;
  footerLink: string;
  onFooterPress: () => void;
  children: React.ReactNode;
};

/** الهيكل المشترك لشاشتي الدخول والتسجيل */
const AuthLayout = ({ title, subtitle, error, footerText, footerLink, onFooterPress, children }: Props) => {
  const ui = useUI();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardView
      style={[styles.flex, { backgroundColor: ui.bg }]}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 80, paddingBottom: insets.bottom + 40 }]}
      >
        <Text style={[styles.title, { color: ui.link }]}>{title}</Text>
        <Text style={[styles.subtitle, { color: ui.muted }]}>{subtitle}</Text>
        {!!error && <Text accessibilityLiveRegion="polite" style={[styles.error, { color: ui.danger }]}>{error}</Text>}
        <View style={styles.form}>{children}</View>
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: ui.muted }]}>{footerText} </Text>
          <TouchableOpacity accessibilityRole="button" hitSlop={12} onPress={onFooterPress}>
            <Text style={[styles.footerLink, { color: ui.link }]}>{footerLink}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 20 },
  title: { textAlign: 'center', fontFamily: 'ClashDisplay-Bold', fontSize: 40, lineHeight: 48 },
  subtitle: { textAlign: 'center', marginTop: 8, fontFamily: 'Montserrat-Medium', fontSize: 18, lineHeight: 22, letterSpacing: 0.36 },
  error: { textAlign: 'center', marginTop: 16, fontFamily: 'Montserrat-Medium', fontSize: 14, lineHeight: 20 },
  form: { marginTop: 44, gap: 20 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 'auto', paddingTop: 40 },
  footerText: { fontFamily: 'Montserrat-Medium', fontSize: 16, lineHeight: 20 },
  footerLink: { fontFamily: 'Montserrat-Bold', fontSize: 16, lineHeight: 20 },
});

export default AuthLayout;
