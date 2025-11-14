import { create } from 'zustand';
import { Assignment, AssignmentStatus } from '../models/Assignment';
import { assignmentRepository } from '../services/database/repositories/AssignmentRepository';

interface AssignmentState {
  assignments: Assignment[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadAssignments: (userId: string) => Promise<void>;
  loadUpcoming: (userId: string, daysAhead?: number) => Promise<void>;
  loadOverdue: (userId: string) => Promise<void>;
  addAssignment: (assignment: Omit<Assignment, 'assignment_id' | 'created_at' | 'updated_at' | 'synced' | 'reminder_sent'>) => Promise<Assignment>;
  updateAssignment: (assignmentId: string, updates: Partial<Assignment>) => Promise<void>;
  deleteAssignment: (assignmentId: string) => Promise<void>;
  markAsCompleted: (assignmentId: string) => Promise<void>;
  clearAssignments: () => void;
}

export const useAssignmentStore = create<AssignmentState>((set, get) => ({
  assignments: [],
  isLoading: false,
  error: null,

  loadAssignments: async (userId: string) => {
    set({ isLoading: true, error: null });
    try {
      const assignments = await assignmentRepository.findByUserId(userId);
      set({ assignments, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load assignments',
        isLoading: false 
      });
    }
  },

  loadUpcoming: async (userId: string, daysAhead = 7) => {
    set({ isLoading: true, error: null });
    try {
      const assignments = await assignmentRepository.findUpcoming(userId, daysAhead);
      set({ assignments, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load upcoming assignments',
        isLoading: false 
      });
    }
  },

  loadOverdue: async (userId: string) => {
    set({ isLoading: true, error: null });
    try {
      const assignments = await assignmentRepository.findOverdue(userId);
      set({ assignments, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load overdue assignments',
        isLoading: false 
      });
    }
  },

  addAssignment: async (assignment) => {
    set({ isLoading: true, error: null });
    try {
      const newAssignment = await assignmentRepository.create(assignment);
      set(state => ({ 
        assignments: [...state.assignments, newAssignment],
        isLoading: false 
      }));
      return newAssignment;
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to add assignment',
        isLoading: false 
      });
      throw error;
    }
  },

  updateAssignment: async (assignmentId: string, updates: Partial<Assignment>) => {
    set({ isLoading: true, error: null });
    try {
      const updatedAssignment = await assignmentRepository.update(assignmentId, updates);
      if (updatedAssignment) {
        set(state => ({ 
          assignments: state.assignments.map(a => 
            a.assignment_id === assignmentId ? updatedAssignment : a
          ),
          isLoading: false 
        }));
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update assignment',
        isLoading: false 
      });
    }
  },

  deleteAssignment: async (assignmentId: string) => {
    set({ isLoading: true, error: null });
    try {
      await assignmentRepository.deleteById(assignmentId);
      set(state => ({ 
        assignments: state.assignments.filter(a => a.assignment_id !== assignmentId),
        isLoading: false 
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to delete assignment',
        isLoading: false 
      });
    }
  },

  markAsCompleted: async (assignmentId: string) => {
    const { updateAssignment } = get();
    await updateAssignment(assignmentId, { status: AssignmentStatus.COMPLETED });
  },

  clearAssignments: () => {
    set({ assignments: [], error: null });
  },
}));
