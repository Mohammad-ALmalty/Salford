import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import auth from '@react-native-firebase/auth';

import Header from '../../components/common/Header';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import StateView from '../../components/common/StateView';
import { useUI } from '../../theme/ThemeProvider';

const WRONG_PASSWORD = ['auth/wrong-password', 'auth/invalid-credential'];

const ChangePasswordScreen = () => {
  const navigation = useNavigation();
  const ui = useUI();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const user = auth().currentUser;
  // حسابات Google و Apple ليس لها كلمة مرور هنا
  const hasPassword = user?.providerData.some(p => p.providerId === 'password');

  const submit = async () => {
    if (!user?.email) return;
    setLoading(true);
    setError('');
    try {
      // Firebase يطلب تأكيد كلمة المرور الحالية قبل تغييرها
      await user.reauthenticateWithCredential(auth.EmailAuthProvider.credential(user.email, current));
      await user.updatePassword(next);
      Alert.alert('Password updated', 'Use your new password next time you log in.');
      navigation.goBack();
    } catch (err: any) {
      setError(WRONG_PASSWORD.includes(err.code) ? 'Your current password is incorrect.' : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: ui.bg }]}>
      <Header title="Change Password" showNotification={false} />
      {!hasPassword ? (
        <StateView title="No password on this account" message="You sign in with Google or Apple, so there is no password to change here." />
      ) : (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <Input placeholder="Current password" secureTextEntry value={current} onChangeText={setCurrent} />
          <Input
            placeholder="New password"
            secureTextEntry
            value={next}
            onChangeText={setNext}
            error={next && next.length < 6 ? 'Use at least 6 characters' : undefined}
          />
          <Input
            placeholder="Confirm new password"
            secureTextEntry
            value={confirm}
            onChangeText={setConfirm}
            error={confirm && confirm !== next ? 'Passwords do not match' : undefined}
          />
          {!!error && <Text style={[styles.error, { color: ui.danger }]}>{error}</Text>}
          <Button
            label="Update Password"
            loading={loading}
            disabled={!current || next.length < 6 || confirm !== next}
            onPress={submit}
          />
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 32, gap: 20 },
  error: { textAlign: 'center', fontFamily: 'Montserrat-Medium', fontSize: 14 },
});

export default ChangePasswordScreen;
