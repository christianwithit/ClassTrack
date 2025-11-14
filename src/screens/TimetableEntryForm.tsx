import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert,
  ActivityIndicator 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import FormInput from '../components/FormInput';
import DropdownSelector from '../components/DropdownSelector';
import { Colors, getRandomCourseColor } from '../constants/colors';
import { DayOfWeek, DAY_NAMES } from '../models/TimetableEntry';
import { useTimetableStore } from '../stores/timetableStore';
import { useUserStore } from '../stores/userStore';

interface FormData {
  course_code: string;
  course_name: string;
  day_of_week: string;
  start_time: string;
  end_time: string;
  venue: string;
  instructor: string;
  notes: string;
}

interface FormErrors {
  course_code?: string;
  course_name?: string;
  day_of_week?: string;
  start_time?: string;
  end_time?: string;
  venue?: string;
}

export default function TimetableEntryForm() {
  const navigation = useNavigation();
  const route = useRoute();
  const { addEntry, updateEntry, isLoading, entries } = useTimetableStore();
  const { user } = useUserStore();
  
  // Check if we're in edit mode
  const params = route.params as { entryId?: string } | undefined;
  const isEditMode = !!params?.entryId;
  const editingEntry = isEditMode ? entries.find(e => e.entry_id === params?.entryId) : null;

  const [formData, setFormData] = useState<FormData>({
    course_code: '',
    course_name: '',
    day_of_week: '',
    start_time: '',
    end_time: '',
    venue: '',
    instructor: '',
    notes: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});

  const dayOptions = DAY_NAMES.map((day, index) => ({
    label: day,
    value: index.toString(),
  }));

  // Populate form data when editing
  useEffect(() => {
    if (isEditMode && editingEntry) {
      setFormData({
        course_code: editingEntry.course_code,
        course_name: editingEntry.course_name,
        day_of_week: editingEntry.day_of_week.toString(),
        start_time: editingEntry.start_time,
        end_time: editingEntry.end_time,
        venue: editingEntry.venue,
        instructor: editingEntry.instructor || '',
        notes: editingEntry.notes || '',
      });
    }
  }, [isEditMode, editingEntry]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.course_code.trim()) {
      newErrors.course_code = 'Course code is required';
    }

    if (!formData.course_name.trim()) {
      newErrors.course_name = 'Course name is required';
    }

    if (!formData.day_of_week) {
      newErrors.day_of_week = 'Day of week is required';
    }

    if (!formData.start_time.trim()) {
      newErrors.start_time = 'Start time is required';
    } else if (!/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(formData.start_time)) {
      newErrors.start_time = 'Invalid time format (use HH:MM)';
    }

    if (!formData.end_time.trim()) {
      newErrors.end_time = 'End time is required';
    } else if (!/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(formData.end_time)) {
      newErrors.end_time = 'Invalid time format (use HH:MM)';
    }

    if (!formData.venue.trim()) {
      newErrors.venue = 'Venue is required';
    }

    // Validate time order
    if (formData.start_time && formData.end_time && !newErrors.start_time && !newErrors.end_time) {
      const startMinutes = timeToMinutes(formData.start_time);
      const endMinutes = timeToMinutes(formData.end_time);
      
      if (startMinutes >= endMinutes) {
        newErrors.end_time = 'End time must be after start time';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const timeToMinutes = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const handleSubmit = async () => {
    if (!validateForm() || !user) {
      return;
    }

    try {
      if (isEditMode && params?.entryId) {
        // Update existing entry
        await updateEntry(params.entryId, {
          course_code: formData.course_code.trim().toUpperCase(),
          course_name: formData.course_name.trim(),
          day_of_week: parseInt(formData.day_of_week) as DayOfWeek,
          start_time: formData.start_time,
          end_time: formData.end_time,
          venue: formData.venue.trim(),
          instructor: formData.instructor.trim() || undefined,
          notes: formData.notes.trim() || undefined,
        });

        Alert.alert('Success', 'Timetable entry updated successfully!', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else {
        // Add new entry
        await addEntry({
          user_id: user.user_id,
          course_code: formData.course_code.trim().toUpperCase(),
          course_name: formData.course_name.trim(),
          day_of_week: parseInt(formData.day_of_week) as DayOfWeek,
          start_time: formData.start_time,
          end_time: formData.end_time,
          venue: formData.venue.trim(),
          instructor: formData.instructor.trim() || undefined,
          color: getRandomCourseColor(),
          notes: formData.notes.trim() || undefined,
        });

        Alert.alert('Success', 'Timetable entry added successfully!', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      }
    } catch (error) {
      Alert.alert('Error', `Failed to ${isEditMode ? 'update' : 'add'} timetable entry. Please try again.`);
    }
  };

  const updateFormData = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancelButton}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEditMode ? 'Edit Class' : 'Add Class'}</Text>
        <TouchableOpacity 
          style={[styles.saveButtonContainer, isLoading && styles.saveButtonDisabled]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={Colors.primary} />
          ) : (
            <>
              <Ionicons name="checkmark" size={16} color={Colors.primary} />
              <Text style={styles.saveButton}>Save</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={styles.form}>
          <FormInput
            label="Course Code"
            value={formData.course_code}
            onChangeText={(text) => updateFormData('course_code', text)}
            placeholder="e.g., CS101"
            error={errors.course_code}
            icon="book-outline"
            required
            autoCapitalize="characters"
          />

          <FormInput
            label="Course Name"
            value={formData.course_name}
            onChangeText={(text) => updateFormData('course_name', text)}
            placeholder="e.g., Introduction to Computer Science"
            error={errors.course_name}
            icon="school-outline"
            required
          />

          <DropdownSelector
            label="Day of Week"
            value={formData.day_of_week}
            options={dayOptions}
            onChange={(value) => updateFormData('day_of_week', value)}
            placeholder="Select day"
            error={errors.day_of_week}
            required
          />

          <View style={styles.timeRow}>
            <View style={styles.timeInput}>
              <FormInput
                label="Start Time"
                value={formData.start_time}
                onChangeText={(text) => updateFormData('start_time', text)}
                placeholder="09:00"
                error={errors.start_time}
                required
                keyboardType="numeric"
              />
            </View>
            <View style={styles.timeInput}>
              <FormInput
                label="End Time"
                value={formData.end_time}
                onChangeText={(text) => updateFormData('end_time', text)}
                placeholder="10:30"
                error={errors.end_time}
                required
                keyboardType="numeric"
              />
            </View>
          </View>

          <FormInput
            label="Venue"
            value={formData.venue}
            onChangeText={(text) => updateFormData('venue', text)}
            placeholder="e.g., Room 101, Science Building"
            error={errors.venue}
            icon="location-outline"
            required
          />

          <FormInput
            label="Instructor"
            value={formData.instructor}
            onChangeText={(text) => updateFormData('instructor', text)}
            placeholder="e.g., Dr. Smith (optional)"
            icon="person-outline"
          />

          <FormInput
            label="Notes"
            value={formData.notes}
            onChangeText={(text) => updateFormData('notes', text)}
            placeholder="Additional notes (optional)"
            multiline
            numberOfLines={3}
            style={styles.notesInput}
          />
        </View>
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
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  cancelButton: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  saveButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  scrollView: {
    flex: 1,
  },
  form: {
    padding: 20,
  },
  timeRow: {
    flexDirection: 'row',
    gap: 16,
  },
  timeInput: {
    flex: 1,
  },
  notesInput: {
    height: 80,
    textAlignVertical: 'top',
  },
});
