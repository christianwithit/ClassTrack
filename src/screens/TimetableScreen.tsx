import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useUserStore } from '../stores/userStore';
import { useTimetableStore } from '../stores/timetableStore';
import { Colors } from '../constants/colors';
import { DAY_ABBREVIATIONS, TimetableEntry } from '../models/TimetableEntry';

export default function TimetableScreen() {
  const navigation = useNavigation();
  const { user } = useUserStore();
  const { entries, loadEntries, deleteEntry } = useTimetableStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) {
      loadEntries(user.user_id);
    }
  }, [user]);

  const groupByDay = () => {
    const grouped: { [key: number]: typeof entries } = {};
    entries.forEach((entry) => {
      if (!grouped[entry.day_of_week]) {
        grouped[entry.day_of_week] = [];
      }
      grouped[entry.day_of_week].push(entry);
    });
    return grouped;
  };

  const groupedEntries = groupByDay();

  const handleDeleteEntry = (entry: TimetableEntry) => {
    Alert.alert(
      'Delete Entry',
      `Are you sure you want to delete ${entry.course_code}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => deleteEntry(entry.entry_id)
        }
      ]
    );
  };

  const handleEditEntry = (entry: TimetableEntry) => {
    (navigation as any).navigate('EditTimetableEntry', { entryId: entry.entry_id });
  };

  const onRefresh = async () => {
    if (!user) return;
    setRefreshing(true);
    try {
      await loadEntries(user.user_id);
    } catch (error) {
      console.error('Error refreshing timetable:', error);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Timetable</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('AddTimetableEntry' as never)}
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
        {DAY_ABBREVIATIONS.map((day, index) => (
          <View key={index} style={styles.daySection}>
            <Text style={styles.dayTitle}>{day}</Text>
            {groupedEntries[index] && groupedEntries[index].length > 0 ? (
              groupedEntries[index].map((entry) => (
                <TouchableOpacity
                  key={entry.entry_id}
                  style={[styles.entryCard, { borderLeftColor: entry.color }]}
                  onPress={() => handleEditEntry(entry)}
                  onLongPress={() => handleDeleteEntry(entry)}
                  activeOpacity={0.7}
                >
                  <View style={styles.entryHeader}>
                    <Text style={styles.courseCode}>{entry.course_code}</Text>
                    <Text style={styles.time}>
                      {entry.start_time} - {entry.end_time}
                    </Text>
                  </View>
                  <Text style={styles.courseName}>{entry.course_name}</Text>
                  <View style={styles.entryDetails}>
                    <View style={styles.detailRow}>
                      <Ionicons name="location-outline" size={14} color={Colors.textSecondary} />
                      <Text style={styles.venue}>{entry.venue}</Text>
                    </View>
                    {entry.instructor && (
                      <View style={styles.detailRow}>
                        <Ionicons name="person-outline" size={14} color={Colors.textSecondary} />
                        <Text style={styles.instructor}>{entry.instructor}</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyDay}>
                <Text style={styles.emptyText}>No classes</Text>
                <Text style={styles.emptySubtext}>Tap + to add classes</Text>
              </View>
            )}
          </View>
        ))}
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
    fontSize: 14,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  daySection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  dayTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  entryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  courseCode: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  time: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
  },
  courseName: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: 8,
  },
  venue: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  instructor: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  entryDetails: {
    marginTop: 8,
    gap: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  emptyDay: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  emptySubtext: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
    opacity: 0.7,
  },
});
