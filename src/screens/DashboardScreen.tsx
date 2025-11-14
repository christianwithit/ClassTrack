import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, RefreshControl, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ExpoGoNotice from '../components/ExpoGoNotice';
import { useUserStore } from '../stores/userStore';
import { useTimetableStore } from '../stores/timetableStore';
import { useAssignmentStore } from '../stores/assignmentStore';
import { Colors } from '../constants/colors';
import { DayOfWeek, DAY_NAMES } from '../models/TimetableEntry';

export default function DashboardScreen() {
  const { user, loadUser, isLoading: userLoading } = useUserStore();
  const { entries, loadEntriesByDay } = useTimetableStore();
  const { assignments, loadUpcoming } = useAssignmentStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    if (user) {
      const today = new Date().getDay();
      // Convert JS day (0=Sunday) to our DayOfWeek (0=Monday)
      const dayOfWeek = today === 0 ? 6 : today - 1;
      loadEntriesByDay(user.user_id, dayOfWeek as DayOfWeek);
      loadUpcoming(user.user_id, 7);
    }
  }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadUser();
      if (user) {
        const today = new Date().getDay();
        const dayOfWeek = today === 0 ? 6 : today - 1;
        await Promise.all([
          loadEntriesByDay(user.user_id, dayOfWeek as DayOfWeek),
          loadUpcoming(user.user_id, 7)
        ]);
      }
    } catch (error) {
      console.error('Error refreshing dashboard:', error);
    } finally {
      setRefreshing(false);
    }
  };

  if (userLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </SafeAreaView>
    );
  }

  const today = new Date();
  const dayOfWeek = today.getDay() === 0 ? 6 : today.getDay() - 1;
  const todayName = DAY_NAMES[dayOfWeek];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <ScrollView 
        style={styles.scrollView}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.greetingContainer}>
            <Text style={styles.greeting}>Hello, {user?.name || 'Student'}! 👋</Text>
            <Text style={styles.date}>
              <Ionicons name="calendar-outline" size={16} color={Colors.textSecondary} />
              {' '}{todayName}, {today.toLocaleDateString()}
            </Text>
          </View>
          <TouchableOpacity style={styles.profileButton}>
            <Ionicons name="person-circle-outline" size={32} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Today's Schedule */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Schedule</Text>
          {entries.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={48} color={Colors.textSecondary} style={styles.emptyIcon} />
              <Text style={styles.emptyText}>No classes today</Text>
              <Text style={styles.emptySubtext}>Enjoy your free time! 🎉</Text>
            </View>
          ) : (
            entries.map((entry) => (
              <View key={entry.entry_id} style={[styles.card, { borderLeftColor: entry.color }]}>
                <Text style={styles.courseCode}>{entry.course_code}</Text>
                <Text style={styles.courseName}>{entry.course_name}</Text>
                <Text style={styles.timeVenue}>
                  {entry.start_time} - {entry.end_time} • {entry.venue}
                </Text>
              </View>
            ))
          )}
        </View>

        {/* Upcoming Assignments */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming Assignments</Text>
          {assignments.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="checkmark-circle-outline" size={48} color={Colors.success} style={styles.emptyIcon} />
              <Text style={styles.emptyText}>All caught up!</Text>
              <Text style={styles.emptySubtext}>No upcoming assignments 📚</Text>
            </View>
          ) : (
            assignments.slice(0, 5).map((assignment) => (
              <View key={assignment.assignment_id} style={styles.card}>
                <Text style={styles.assignmentTitle}>{assignment.title}</Text>
                <Text style={styles.courseCode}>{assignment.course_code}</Text>
                <Text style={styles.dueDate}>
                  Due: {new Date(assignment.due_date).toLocaleDateString()}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
      <ExpoGoNotice />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  greetingContainer: {
    flex: 1,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  date: {
    fontSize: 16,
    color: Colors.textSecondary,
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileButton: {
    padding: 4,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  courseCode: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 4,
  },
  courseName: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: 4,
  },
  timeVenue: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  assignmentTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: 4,
  },
  dueDate: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyIcon: {
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
