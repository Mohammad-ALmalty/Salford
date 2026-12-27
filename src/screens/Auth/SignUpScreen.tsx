import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';

import AuthLayout from './AuthLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { LockIcon, MailIcon } from '../../components/icons';
import { useAuth } from '../../hooks/useAuth';
import { useUI } from '../../theme/ThemeProvider';
import { useAppConfig } from '../../context/AppConfigContext';
import { AUTH_ROUTES } from '../../constants/routes';

const SignUpScreen = () => {
  const navigation = useNavigation<any>();
  const ui = useUI();
  const { auth: content } = useAppConfig();
  const { register, isLoading, error, clearError } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const mismatch = !!confirm && confirm !== password;
  const tooShort = !!password && password.length < 6;

  // Figma لا يحتوي حقل اسم، لذلك يُستخرج من البريد ويمكن تعديله من الملف الشخصي
  const submit = () => register({ name: email.trim().split('@')[0], email, password });

  return (
    <AuthLayout
      title={content.signupTitle}
      subtitle={content.signupSubtitle}
      error={error}
      footerText="Joined us before?"
      footerLink="Login"
      onFooterPress={() => { clearError(); navigation.navigate(AUTH_ROUTES.LOGIN); }}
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
        error={tooShort ? 'Use at least 6 characters' : undefined}
        leftIcon={<LockIcon width={23} height={22} color={ui.icon} />}
      />
      <Input
        placeholder="Confirm password"
        accessibilityLabel="Confirm password"
        value={confirm}
        onChangeText={setConfirm}
        secureTextEntry
        autoCapitalize="none"
        error={mismatch ? 'Passwords do not match' : undefined}
        leftIcon={<LockIcon width={23} height={22} color={ui.icon} />}
      />
      <Button
        label="Sign up"
        loading={isLoading}
        disabled={!email.trim() || password.length < 6 || confirm !== password}
        onPress={submit}
      />
    </AuthLayout>
  );
};

export default SignUpScreen;
