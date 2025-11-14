import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Colors } from '../constants/colors';

const EXPO_GO_NOTICE_KEY = 'expo_go_notice_shown';

export default function ExpoGoNotice() {
  const [visible, setVisible] = useState(false);
  const isExpoGo = Constants.appOwnership === 'expo';

  useEffect(() => {
    const checkNoticeShown = async () => {
      if (!isExpoGo) return;
      
      try {
        const noticeShown = await AsyncStorage.getItem(EXPO_GO_NOTICE_KEY);
        if (!noticeShown) {
          // Show notice after a short delay
          setTimeout(() => setVisible(true), 2000);
        }
      } catch (error) {
        console.log('Error checking notice status:', error);
      }
    };

    checkNoticeShown();
  }, [isExpoGo]);

  const handleDismiss = async () => {
    try {
      await AsyncStorage.setItem(EXPO_GO_NOTICE_KEY, 'true');
      setVisible(false);
    } catch (error) {
      console.log('Error saving notice status:', error);
      setVisible(false);
    }
  };

  if (!isExpoGo || !visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleDismiss}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Ionicons name="information-circle" size={24} color={Colors.primary} />
            <Text style={styles.title}>Running in Expo Go</Text>
          </View>
          
          <Text style={styles.message}>
            You're using Expo Go for development! Your app works perfectly, but notifications 
            will be limited until you build the full app.
          </Text>

          <View style={styles.features}>
            <View style={styles.featureRow}>
              <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
              <Text style={styles.featureText}>All core features work</Text>
            </View>
            <View style={styles.featureRow}>
              <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
              <Text style={styles.featureText}>Data is saved locally</Text>
            </View>
            <View style={styles.featureRow}>
              <Ionicons name="information-circle" size={16} color={Colors.textSecondary} />
              <Text style={styles.featureText}>Notifications work in built app</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.button} onPress={handleDismiss}>
            <Text style={styles.buttonText}>Got it!</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    maxWidth: 350,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginLeft: 8,
  },
  message: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 20,
  },
  features: {
    marginBottom: 24,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: Colors.text,
    marginLeft: 8,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
