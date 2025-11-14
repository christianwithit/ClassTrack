import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useUserStore } from '../stores/userStore';
import { useAssignmentStore } from '../stores/assignmentStore';
import { Colors } from '../constants/colors';
import { PRIORITY_COLORS, STATUS_COLORS, Assignment } from '../models/Assignment';

export default function AssignmentsScreen() {
  const navigation = useNavigation();
  const { user } = useUserStore();
  const { assignments, loadAssignments, deleteAssignment } = useAssignmentStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) {
      loadAssignments(user.user_id);
    }
  }, [user]);

  const handleDeleteAssignment = (assignment: Assignment) => {
    Alert.alert(
      'Delete Assignment',
      `Are you sure you want to delete "${assignment.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => deleteAssignment(assignment.assignment_id)
        }
      ]
    );
  };

  const handleEditAssignment = (assignment: Assignment) => {
    (navigation as any).navigate('EditAssignment', { assignmentId: assignment.assignment_id });
  };

  const onRefresh = async () => {
    if (!user) return;
    setRefreshing(true);
    try {
      await loadAssignments(user.user_id);
    } catch (error) {
      console.error('Error refreshing assignments:', error);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Assignments</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('AddAssignment' as never)}
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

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
        {assignments.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={48} color={Colors.textSecondary} style={styles.emptyIcon} />
            <Text style={styles.emptyText}>No assignments yet</Text>
            <Text style={styles.emptySubtext}>Tap + to add • Tap item to edit • Long press to delete</Text>
          </View>
        ) : (
          assignments.map((assignment) => (
            <TouchableOpacity 
              key={assignment.assignment_id} 
              style={styles.card}
              onPress={() => handleEditAssignment(assignment)}
              onLongPress={() => handleDeleteAssignment(assignment)}
              activeOpacity={0.7}
            >
              <View style={styles.cardHeader}>
                <View style={styles.badges}>
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: PRIORITY_COLORS[assignment.priority] },
                    ]}
                  >
                    <Text style={styles.badgeText}>{assignment.priority}</Text>
                  </View>
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: STATUS_COLORS[assignment.status] },
                    ]}
                  >
                    <Text style={styles.badgeText}>{assignment.status}</Text>
                  </View>
                </View>
              </View>
              <Text style={styles.title}>{assignment.title}</Text>
              <Text style={styles.courseCode}>{assignment.course_code}</Text>
              {assignment.description && (
                <Text style={styles.description} numberOfLines={2}>
                  {assignment.description}
                </Text>
              )}
              <View style={styles.dueDateContainer}>
                <Ionicons name="time-outline" size={16} color={Colors.textSecondary} />
                <Text style={styles.dueDate}>
                  Due: {new Date(assignment.due_date).toLocaleDateString()} at{' '}
                  {new Date(assignment.due_date).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
  },
  addButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  courseCode: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.primary,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  dueDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dueDate: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
