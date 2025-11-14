import { create } from 'zustand';
import { User } from '../models/User';
import { userRepository } from '../services/database/repositories/UserRepository';

interface UserState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadUser: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
  createUser: (name: string) => Promise<void>;
  clearUser: () => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  isLoading: false,
  error: null,

  loadUser: async () => {
    set({ isLoading: true, error: null });
    try {
      let user = await userRepository.getCurrentUser();
      
      // Create default user if none exists
      if (!user) {
        user = await userRepository.createDefaultUser();
      }
      
      set({ user, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load user',
        isLoading: false 
      });
    }
  },

  updateUser: async (updates: Partial<User>) => {
    const { user } = get();
    if (!user) return;

    set({ isLoading: true, error: null });
    try {
      const updatedUser = await userRepository.update(user.user_id, updates);
      set({ user: updatedUser, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update user',
        isLoading: false 
      });
    }
  },

  createUser: async (name: string) => {
    set({ isLoading: true, error: null });
    try {
      const user = await userRepository.create({
        name,
        preferences: {
          theme: 'system',
          notifications_enabled: true,
          reminder_times: [60, 1440],
          sync_enabled: false,
          default_priority: 'medium',
        },
      });
      set({ user, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to create user',
        isLoading: false 
      });
    }
  },

  clearUser: () => {
    set({ user: null, error: null });
  },
}));
