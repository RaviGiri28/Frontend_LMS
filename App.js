import React, { useEffect } from 'react';
import RootNavigator from './src/navigation/RootNavigator';
import messaging from '@react-native-firebase/messaging';
import { Alert, PermissionsAndroid, Platform } from 'react-native';
import { sendTokenToBackend } from './src/data/apiFunctions';

async function requestPermission() {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    );
  }

  const authStatus = await messaging().requestPermission();

  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  return enabled;
}

async function getFCMToken() {
  const token = await messaging().getToken();
  console.log('🔥 FCM TOKEN:', token);
    await sendTokenToBackend(token);
  return token;
}

function App() {
  useEffect(() => {
    const initFCM = async () => {
      const hasPermission = await requestPermission();

      if (hasPermission) {
        await getFCMToken();
      }
    };

    initFCM();

    // Foreground notification listener
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      Alert.alert(
        remoteMessage.notification?.title ?? 'Notification',
        remoteMessage.notification?.body ?? ''
      );
    });

    return unsubscribe;
  }, []);

  return <RootNavigator />;
}

export default App;