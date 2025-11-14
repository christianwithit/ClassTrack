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
import CustomDateTimePicker from '../components/DateTimePicker';
import { Colors } from '../constants/colors';
import { Priority, AssignmentStatus } from '../models/Assignment';
import { useAssignmentStore } from '../stores/assignmentStore';
import { useUserStore } from '../stores/userStore';
import { notificationService } from '../services/notifications/NotificationService';

interface FormData {
  course_code: string;
  course_name: string;
  title: string;
  description: string;
  due_date: Date;
  priority: string;
  status: string;
}

interface FormErrors {
  course_code?: string;
  course_name?: string;
  title?: string;
  due_date?: string;
  priority?: string;
  status?: string;
}

export default function AssignmentForm() {
  const navigation = useNavigation();
  const route = useRoute();
  const { addAssignment, updateAssignment, isLoading, assignments } = useAssignmentStore();
  const { user } = useUserStore();
  
  // Check if we're in edit mode
  const params = route.params as { assignmentId?: string } | undefined;
  const isEditMode = !!params?.assignmentId;
  const editingAssignment = isEditMode ? assignments.find(a => a.assignment_id === params?.assignmentId) : null;

  const [formData, setFormData] = useState<FormData>({
    course_code: '',
    course_name: '',
    title: '',
    description: '',
    due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Default to 1 week from now
    priority: Priority.MEDIUM,
    status: AssignmentStatus.PENDING,
  });

  const [errors, setErrors] = useState<FormErrors>({});

  const priorityOptions = [
    { label: 'Low Priority', value: Priority.LOW },
    { label: 'Medium Priority', value: Priority.MEDIUM },
    { label: 'High Priority', value: Priority.HIGH },
  ];

  const statusOptions = [
    { label: 'Pending', value: AssignmentStatus.PENDING },
    { label: 'In Progress', value: AssignmentStatus.IN_PROGRESS },
    { label: 'Completed', value: AssignmentStatus.COMPLETED },
  ];

  // Populate form data when editing
  useEffect(() => {
    if (isEditMode && editingAssignment) {
      setFormData({
        course_code: editingAssignment.course_code,
        course_name: editingAssignment.course_name,
        title: editingAssignment.title,
        description: editingAssignment.description || '',
        due_date: new Date(editingAssignment.due_date),
        priority: editingAssignment.priority,
        status: editingAssignment.status,
      });
    }
  }, [isEditMode, editingAssignment]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.course_code.trim()) {
      newErrors.course_code = 'Course code is required';
    }

    if (!formData.course_name.trim()) {
      newErrors.course_name = 'Course name is required';
    }

    if (!formData.title.trim()) {
      newErrors.title = 'Assignment title is required';
    }

    if (!formData.priority) {
      newErrors.priority = 'Priority is required';
    }

    if (!formData.status) {
      newErrors.status = 'Status is required';
    }

    // Check if due date is in the past
    if (formData.due_date < new Date()) {
      newErrors.due_date = 'Due date cannot be in the past';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm() || !user) {
      return;
    }

    try {
      if (isEditMode && params?.assignmentId) {
        // Update existing assignment
        await updateAssignment(params.assignmentId, {
          course_code: formData.course_code.trim().toUpperCase(),
          course_name: formData.course_name.trim(),
          title: formData.title.trim(),
          description: formData.description.trim() || undefined,
          due_date: formData.due_date.toISOString(),
          priority: formData.priority as Priority,
          status: formData.status as AssignmentStatus,
        });

        Alert.alert('Success', 'Assignment updated successfully!', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else {
        // Add new assignment
        const newAssignment = await addAssignment({
          user_id: user.user_id,
          course_code: formData.course_code.trim().toUpperCase(),
          course_name: formData.course_name.trim(),
          title: formData.title.trim(),
          description: formData.description.trim() || undefined,
          due_date: formData.due_date.toISOString(),
          priority: formData.priority as Priority,
          status: formData.status as AssignmentStatus,
        });

        // Schedule notification reminder for new assignments
        if (newAssignment) {
          await notificationService.scheduleAssignmentReminder(newAssignment);
        }

        Alert.alert('Success', 'Assignment added successfully!', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      }
    } catch (error) {
      Alert.alert('Error', `Failed to ${isEditMode ? 'update' : 'add'} assignment. Please try again.`);
    }
  };

  const updateFormData = (field: keyof FormData, value: string | Date) => {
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
        <Text style={styles.headerTitle}>{isEditMode ? 'Edit Assignment' : 'Add Assignment'}</Text>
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
            required
            error={errors.course_code}
            icon="book-outline"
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

          <FormInput
            label="Assignment Title"
            value={formData.title}
            onChangeText={(text) => updateFormData('title', text)}
            placeholder="e.g., Project 1: Calculator App"
            error={errors.title}
            icon="document-text-outline"
            required
          />

          <FormInput
            label="Description"
            value={formData.description}
            onChangeText={(text) => updateFormData('description', text)}
            placeholder="Assignment details and requirements (optional)"
            multiline
            numberOfLines={4}
            style={styles.descriptionInput}
          />

          <CustomDateTimePicker
            label="Due Date"
            value={formData.due_date}
            onChange={(date) => updateFormData('due_date', date)}
            mode="datetime"
            error={errors.due_date}
            required
          />

          <DropdownSelector
            label="Priority"
            value={formData.priority}
            options={priorityOptions}
            onChange={(value) => updateFormData('priority', value)}
            error={errors.priority}
            required
          />

          <DropdownSelector
            label="Status"
            value={formData.status}
            options={statusOptions}
            onChange={(value) => updateFormData('status', value)}
            error={errors.status}
            required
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
  descriptionInput: {
    height: 100,
    textAlignVertical: 'top',
  },
});
