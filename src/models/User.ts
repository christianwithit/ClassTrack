export interface User {
  user_id: string;
  name: string;
  email?: string;
  university?: string;
  program?: string;
  semester?: string;
  created_at: string;
  updated_at: string;
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  notifications_enabled: boolean;
  reminder_times: number[]; // minutes before due date
  sync_enabled: boolean;
  default_priority: 'low' | 'medium' | 'high';
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  theme: 'system',
  notifications_enabled: true,
  reminder_times: [60, 1440], // 1 hour and 1 day before
  sync_enabled: false,
  default_priority: 'medium',
};
