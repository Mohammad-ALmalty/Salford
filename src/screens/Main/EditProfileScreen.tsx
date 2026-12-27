import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';

import Header from '../../components/common/Header';
import Avatar from '../../components/common/Avatar';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../hooks/useAuth';
import { useUI } from '../../theme/ThemeProvider';
import { uploadAvatarApi } from '../../api/user.api';
import { apiErrorMessage } from '../../api/client';

const EditProfileScreen = () => {
  const navigation = useNavigation();
  const ui = useUI();
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.displayName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const save = async () => {
    setSaving(true);
    const result = await updateProfile({ displayName: name.trim(), phone: phone.trim() });
    setSaving(false);
    if (result.success) navigation.goBack();
    else Alert.alert('Profile not saved', result.error);
  };

  const changePhoto = async () => {
    const picked = await launchImageLibrary({ mediaType: 'photo', maxWidth: 512, maxHeight: 512, quality: 0.8 });
    const asset = picked.assets?.[0];
    if (!asset?.uri || !user) return;
    setUploading(true);
    try {
      const photoURL = await uploadAvatarApi(user.id, {
        uri: asset.uri, type: asset.type ?? 'image/jpeg', name: asset.fileName ?? 'avatar.jpg',
      });
      const result = await updateProfile({ photoURL });
      if (!result.success) Alert.alert('Photo not saved', result.error);
    } catch (error) {
      Alert.alert('Photo not uploaded', apiErrorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: ui.bg }]}>
      <Header title="Edit Profile" showNotification={false} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <TouchableOpacity accessibilityRole="button" disabled={uploading} onPress={changePhoto} style={styles.photo}>
          <Avatar uri={user?.photoURL} name={user?.displayName} size={100} />
          {uploading
            ? <ActivityIndicator color={ui.primary} />
            : <Text style={[styles.photoText, { color: ui.link }]}>Change Photo</Text>}
        </TouchableOpacity>
        <Text style={[styles.label, { color: ui.title }]}>Full Name</Text>
        <Input value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" />
        <Text style={[styles.label, { color: ui.title }]}>Email Address</Text>
        <Input value={user?.email} editable={false} />
        <Text style={[styles.label, { color: ui.title }]}>Phone Number</Text>
        <Input value={phone} onChangeText={setPhone} placeholder="+1 234 567 890" keyboardType="phone-pad" />
        <Button label="Save Changes" loading={saving} disabled={!name.trim()} onPress={save} style={styles.save} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40 },
  photo: { alignSelf: 'center', alignItems: 'center', gap: 10 },
  photoText: { fontFamily: 'Montserrat-SemiBold', fontSize: 14 },
  label: { marginTop: 18, marginBottom: 8, marginLeft: 4, fontFamily: 'Montserrat-SemiBold', fontSize: 14 },
  save: { marginTop: 36 },
});

export default EditProfileScreen;
