import * as Notifications from 'expo-notifications';
import { Platform, Alert } from 'react-native';
import { Assignment } from '../../models/Assignment';
import Constants from 'expo-constants';

// Check if we're in Expo Go
const isExpoGo = Constants.appOwnership === 'expo';

// Configure notification behavior (only if not in Expo Go)
if (!isExpoGo) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export class NotificationService {
  private static instance: NotificationService;

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  /**
   * Request notification permissions
   */
  async requestPermissions(): Promise<boolean> {
    // In Expo Go, notifications have limited functionality
    if (isExpoGo) {
      console.log('📱 Running in Expo Go - Notifications will work when you build the app');
      return false;
    }

    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Notification permissions not granted');
        return false;
      }

      // For Android, set up notification channel
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('assignments', {
          name: 'Assignment Reminders',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#6366F1',
        });
      }

      return true;
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
      return false;
    }
  }

  /**
   * Schedule a notification for an assignment
   */
  async scheduleAssignmentReminder(assignment: Assignment): Promise<string | null> {
    // In Expo Go, show a friendly message instead of trying to schedule
    if (isExpoGo) {
      Alert.alert(
        '📚 Reminder Set!',
        `Your assignment "${assignment.title}" reminder is saved! Notifications will work when you build the full app.`,
        [{ text: 'Got it!' }]
      );
      return null;
    }

    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return null;
      }

      const dueDate = new Date(assignment.due_date);
      const now = new Date();

      // Schedule notification 1 day before due date
      const reminderDate = new Date(dueDate.getTime() - 24 * 60 * 60 * 1000);

      // Don't schedule if reminder time is in the past
      if (reminderDate <= now) {
        return null;
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '📚 Assignment Due Tomorrow',
          body: `${assignment.title} for ${assignment.course_code} is due tomorrow`,
          data: {
            assignmentId: assignment.assignment_id,
            type: 'assignment_reminder',
          },
          sound: true,
        },
        trigger: { date: reminderDate },
      });

      console.log(`Scheduled reminder for assignment ${assignment.title} at ${reminderDate}`);
      return notificationId;
    } catch (error) {
      console.error('Error scheduling assignment reminder:', error);
      return null;
    }
  }

  /**
   * Schedule multiple reminders for an assignment
   */
  async scheduleMultipleReminders(assignment: Assignment): Promise<string[]> {
    const notificationIds: string[] = [];

    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return notificationIds;
      }

      const dueDate = new Date(assignment.due_date);
      const now = new Date();

      // Schedule reminders at different intervals
      const reminderIntervals = [
        { hours: 24, title: '📚 Assignment Due Tomorrow' },
        { hours: 2, title: '⏰ Assignment Due in 2 Hours' },
      ];

      for (const interval of reminderIntervals) {
        const reminderDate = new Date(dueDate.getTime() - interval.hours * 60 * 60 * 1000);

        // Skip if reminder time is in the past
        if (reminderDate <= now) {
          continue;
        }

        const notificationId = await Notifications.scheduleNotificationAsync({
          content: {
            title: interval.title,
            body: `${assignment.title} for ${assignment.course_code}`,
            data: {
              assignmentId: assignment.assignment_id,
              type: 'assignment_reminder',
              interval: interval.hours,
            },
            sound: true,
          },
          trigger: { date: reminderDate },
        });

        if (notificationId) {
          notificationIds.push(notificationId);
        }
      }

      return notificationIds;
    } catch (error) {
      console.error('Error scheduling multiple reminders:', error);
      return notificationIds;
    }
  }

  /**
   * Cancel a scheduled notification
   */
  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      console.log(`Cancelled notification ${notificationId}`);
    } catch (error) {
      console.error('Error cancelling notification:', error);
    }
  }

  /**
   * Cancel all notifications for an assignment
   */
  async cancelAssignmentNotifications(assignmentId: string): Promise<void> {
    try {
      const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();
      
      for (const notification of scheduledNotifications) {
        if (notification.content.data?.assignmentId === assignmentId) {
          await this.cancelNotification(notification.identifier);
        }
      }
    } catch (error) {
      console.error('Error cancelling assignment notifications:', error);
    }
  }

  /**
   * Get all scheduled notifications
   */
  async getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  }

  /**
   * Send an immediate notification (for testing)
   */
  async sendImmediateNotification(title: string, body: string): Promise<void> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return;
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          sound: true,
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error('Error sending immediate notification:', error);
    }
  }
}

export const notificationService = NotificationService.getInstance();
