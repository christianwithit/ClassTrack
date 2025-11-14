export const Config = {
  // App info
  APP_NAME: 'ClassTrack',
  APP_VERSION: '1.0.0',

  // Database
  DATABASE_VERSION: 1,

  // Notifications
  DEFAULT_REMINDER_TIMES: [60, 1440], // 1 hour and 1 day before (in minutes)
  
  // Sync
  SYNC_INTERVAL: 5 * 60 * 1000, // 5 minutes
  MAX_SYNC_RETRIES: 3,

  // UI
  MAX_TIMETABLE_ENTRIES_PER_DAY: 10,
  DEFAULT_TIMETABLE_START_HOUR: 8,
  DEFAULT_TIMETABLE_END_HOUR: 18,

  // Firebase (to be configured)
  FIREBASE_CONFIG: {
    apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
    authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
    storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
  },
};
