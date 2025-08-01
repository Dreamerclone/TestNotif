import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { registerForPushNotificationsAsync } from './utils/notifications';

export default function App() {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);

  useEffect(() => {
    registerForPushNotificationsAsync().then(token => {
      setExpoPushToken(token || null);
    });
  }, []);

  const sendPushNotification = async (token: string, message: string) => {
    await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: token,
        sound: 'default',
        title: '📬 Letter Submitted',
        body: message,
      }),
    });
  };

  const handleSubmit = async () => {
    try {
      const name = 'Joshua Jade Erojo';
      const email = 'joshua@example.com';
      const content = 'Request for system access approval.';

      await firestore().collection('letters').add({
        name,
        email,
        content,
        timestamp: firestore.FieldValue.serverTimestamp(),
      });

      if (expoPushToken) {
        await sendPushNotification(expoPushToken, 'Your letter was successfully submitted!');
      }

      Alert.alert('Success', 'Letter submitted, email and push notification sent.');

    } catch (error) {
      console.error('Submission Error:', error);
      Alert.alert('Error', 'Something went wrong.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Submit a Letter</Text>
      <Button title="Submit Letter" onPress={handleSubmit} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1e1e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 22,
    marginBottom: 20,
  },
});
