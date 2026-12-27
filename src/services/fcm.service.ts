import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';
import { Platform } from 'react-native';
import auth from '@react-native-firebase/auth';
import { updateFcmTokenApi } from '../api/user.api';

export const fcmService = {
  registerAppWithFCM: async () => {
    if (Platform.OS === 'ios') {
      await messaging().registerDeviceForRemoteMessages();
    }
  },

  requestPermission: async () => {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      console.log('Authorization status:', authStatus);
      await fcmService.getToken();
    }
  },

  getToken: async () => {
    try {
      const fcmToken = await messaging().getToken();
      if (fcmToken) {
        console.log('FCM Token:', fcmToken);
        await fcmService.updateTokenInMongoDB(fcmToken);
      }
    } catch (error) {
      console.log('Error getting FCM token:', error);
    }
  },

  updateTokenInMongoDB: async (token: string) => {
    const user = auth().currentUser;
    if (user) {
      try {
        await updateFcmTokenApi(user.uid, token);
        console.log('✅ FCM Token synced with MongoDB');
      } catch (error) {
        console.warn('⚠️ Failed to sync FCM token (backend may be offline):', error);
      }
    }
  },

  listenToForegroundMessages: () => {
    return messaging().onMessage(async remoteMessage => {
      console.log('A new FCM message arrived!', JSON.stringify(remoteMessage));
      await fcmService.displayNotification(remoteMessage);
    });
  },

  displayNotification: async (remoteMessage: any) => {
    // Create a channel (required for Android)
    const channelId = await notifee.createChannel({
      id: 'default',
      name: 'Default Channel',
      importance: AndroidImportance.HIGH,
    });

    // Display a notification
    await notifee.displayNotification({
      title: remoteMessage.notification?.title || remoteMessage.data?.title,
      body: remoteMessage.notification?.body || remoteMessage.data?.body,
      android: {
        channelId,
        smallIcon: 'ic_notification',
        color: '#087E8B',
        // pressAction is needed if you want the notification to open the app when pressed
        pressAction: {
          id: 'default',
        },
      },
    });
  },

  subscribeToTopic: (topic: string) => {
    messaging()
      .subscribeToTopic(topic)
      .then(() => console.log(`Subscribed to topic: ${topic}`));
  }
};
