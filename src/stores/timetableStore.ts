import { create } from 'zustand';
import { TimetableEntry, DayOfWeek } from '../models/TimetableEntry';
import { timetableRepository } from '../services/database/repositories/TimetableRepository';

interface TimetableState {
  entries: TimetableEntry[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadEntries: (userId: string) => Promise<void>;
  loadEntriesByDay: (userId: string, day: DayOfWeek) => Promise<void>;
  addEntry: (entry: Omit<TimetableEntry, 'entry_id' | 'created_at' | 'updated_at' | 'synced'>) => Promise<void>;
  updateEntry: (entryId: string, updates: Partial<TimetableEntry>) => Promise<void>;
  deleteEntry: (entryId: string) => Promise<void>;
  clearEntries: () => void;
}

export const useTimetableStore = create<TimetableState>((set, get) => ({
  entries: [],
  isLoading: false,
  error: null,

  loadEntries: async (userId: string) => {
    set({ isLoading: true, error: null });
    try {
      const entries = await timetableRepository.findByUserId(userId);
      set({ entries, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load timetable',
        isLoading: false 
      });
    }
  },

  loadEntriesByDay: async (userId: string, day: DayOfWeek) => {
    set({ isLoading: true, error: null });
    try {
      const entries = await timetableRepository.findByDay(userId, day);
      set({ entries, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load timetable',
        isLoading: false 
      });
    }
  },

  addEntry: async (entry) => {
    set({ isLoading: true, error: null });
    try {
      const newEntry = await timetableRepository.create(entry);
      set(state => ({ 
        entries: [...state.entries, newEntry],
        isLoading: false 
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to add entry',
        isLoading: false 
      });
    }
  },

  updateEntry: async (entryId: string, updates: Partial<TimetableEntry>) => {
    set({ isLoading: true, error: null });
    try {
      const updatedEntry = await timetableRepository.update(entryId, updates);
      if (updatedEntry) {
        set(state => ({ 
          entries: state.entries.map(e => 
            e.entry_id === entryId ? updatedEntry : e
          ),
          isLoading: false 
        }));
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update entry',
        isLoading: false 
      });
    }
  },

  deleteEntry: async (entryId: string) => {
    set({ isLoading: true, error: null });
    try {
      await timetableRepository.deleteById(entryId);
      set(state => ({ 
        entries: state.entries.filter(e => e.entry_id !== entryId),
        isLoading: false 
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to delete entry',
        isLoading: false 
      });
    }
  },

  clearEntries: () => {
    set({ entries: [], error: null });
  },
}));
