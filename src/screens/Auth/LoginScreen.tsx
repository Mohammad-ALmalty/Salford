import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import AuthLayout from './AuthLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { LockIcon, MailIcon } from '../../components/icons';
import GoogleLogo from '../../assets/Google.svg';
import AppleLogo from '../../assets/Vector.svg';
import { useAuth } from '../../hooks/useAuth';
import { useUI } from '../../theme/ThemeProvider';
import { useAppConfig } from '../../context/AppConfigContext';
import { AUTH_ROUTES } from '../../constants/routes';

const LoginScreen = () => {
  const navigation = useNavigation<any>();
  const ui = useUI();
  const { auth: content } = useAppConfig();
  const { login, googleSignIn, appleSignIn, resetPassword, isLoading, error, clearError } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showReset, setShowReset] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const canSubmit = !!email.trim() && !!password;

  const closeReset = () => {
    setShowReset(false);
    setResetSent(false);
    clearError();
  };

  const sendReset = async () => {
    const result = await resetPassword(email);
    if (result.success) setResetSent(true);
  };

  return (
    <>
      <AuthLayout
        title={content.loginTitle}
        subtitle={content.loginSubtitle}
        error={showReset ? null : error}
        footerText="Don’t have an account?"
        footerLink="Sign Up"
        onFooterPress={() => { clearError(); navigation.navigate(AUTH_ROUTES.SIGN_UP); }}
      >
        <Input
          placeholder="abc@email.com"
          accessibilityLabel="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          leftIcon={<MailIcon width={23} height={22} color={ui.icon} />}
        />
        <Input
          placeholder="Enter your password"
          accessibilityLabel="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="password"
          leftIcon={<LockIcon width={23} height={22} color={ui.icon} />}
        />
        <Button
          label="Login"
          loading={isLoading}
          disabled={!canSubmit}
          onPress={() => login({ email, password, rememberMe })}
          style={styles.submit}
        />

        <View style={styles.options}>
          <TouchableOpacity
            accessibilityRole="switch"
            accessibilityState={{ checked: rememberMe }}
            style={styles.remember}
            onPress={() => setRememberMe(value => !value)}
          >
            <View style={[styles.track, { backgroundColor: rememberMe ? ui.primary : '#BDBDBD' }]}>
              <View style={[styles.thumb, rememberMe && styles.thumbOn]} />
            </View>
            <Text style={[styles.optionText, { color: ui.title }]}>Remember Me</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" hitSlop={8} onPress={() => { clearError(); setShowReset(true); }}>
            <Text style={[styles.optionText, { color: ui.title }]}>Forgot Password?</Text>
          </TouchableOpacity>
        </View>

        {(content.showGoogle || content.showApple) && (
          <Text style={[styles.or, { color: ui.muted }]}>Or</Text>
        )}
        <View style={styles.socials}>
          {content.showGoogle && (
            <TouchableOpacity
              accessibilityRole="button"
              disabled={isLoading}
              style={[styles.social, { backgroundColor: ui.card }]}
              onPress={googleSignIn}
            >
              <GoogleLogo width={28} height={28} />
              <Text style={[styles.socialText, { color: ui.body }]}>Sign in with Google</Text>
            </TouchableOpacity>
          )}
          {content.showApple && (
            <TouchableOpacity
              accessibilityRole="button"
              disabled={isLoading}
              style={[styles.social, { backgroundColor: '#FFFFFF' }]}
              onPress={appleSignIn}
            >
              <AppleLogo width={28} height={33} />
              <Text style={[styles.socialText, styles.appleText]}>Sign in with Apple</Text>
            </TouchableOpacity>
          )}
        </View>
      </AuthLayout>

      <Modal visible={showReset} transparent statusBarTranslucent navigationBarTranslucent animationType="fade" onRequestClose={closeReset}>
        <Pressable style={styles.overlay} onPress={closeReset}>
          <Pressable style={[styles.dialog, { backgroundColor: ui.bg }]}>
            <Text style={[styles.dialogTitle, { color: ui.link }]}>Reset Password</Text>
            <Text style={[styles.dialogText, { color: ui.muted }]}>
              {resetSent
                ? `If ${email.trim()} has an account, a reset link is on its way. Check your inbox.`
                : 'Enter your email address to receive a password reset link.'}
            </Text>
            {resetSent ? (
              <Button label="Done" onPress={closeReset} />
            ) : (
              <>
                <Input
                  placeholder="abc@email.com"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  error={error ?? undefined}
                  leftIcon={<MailIcon width={23} height={22} color={ui.icon} />}
                />
                <Button label="Send Link" loading={isLoading} disabled={!email.trim()} onPress={sendReset} />
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  submit: { marginTop: 10 },
  options: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  remember: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  track: { width: 32, height: 19, borderRadius: 10, justifyContent: 'center', paddingHorizontal: 2 },
  thumb: { width: 15, height: 15, borderRadius: 8, backgroundColor: '#FFFFFF' },
  thumbOn: { alignSelf: 'flex-end' },
  optionText: { fontFamily: 'Montserrat-Regular', fontSize: 14, lineHeight: 23 },
  or: { textAlign: 'center', fontFamily: 'Montserrat-Medium', fontSize: 20, lineHeight: 24, marginVertical: 8 },
  socials: { gap: 16 },
  social: { height: 58, borderRadius: 30, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 },
  socialText: { fontFamily: 'Montserrat-Regular', fontSize: 16 },
  appleText: { color: '#34312F' },
  overlay: { flex: 1, justifyContent: 'center', padding: 27, backgroundColor: 'rgba(0,0,0,0.7)' },
  dialog: { borderRadius: 30, padding: 24, gap: 16 },
  dialogTitle: { textAlign: 'center', fontFamily: 'ClashDisplay-Bold', fontSize: 24 },
  dialogText: { textAlign: 'center', fontFamily: 'Montserrat-Medium', fontSize: 14, lineHeight: 20 },
});

export default LoginScreen;
