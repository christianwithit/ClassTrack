import { useState, useEffect } from 'react';
import { syncEngine } from '../services/firebase/syncEngine';
import { useUserStore } from '../stores/userStore';

export const useSync = () => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const { user } = useUserStore();

  const isAvailable = syncEngine.isAvailable();
  const isSyncEnabled = user?.preferences.sync_enabled ?? false;

  /**
   * Manually trigger a sync
   */
  const triggerSync = async () => {
    if (!isAvailable || !isSyncEnabled || !user) {
      console.log('Sync not available or not enabled');
      return;
    }

    setIsSyncing(true);
    setSyncError(null);

    try {
      // TODO: Implement actual sync logic
      // This would involve:
      // 1. Get all unsynced items from local DB
      // 2. Push them to Firebase
      // 3. Pull any remote changes
      // 4. Resolve conflicts
      // 5. Update local DB

      console.log('Sync triggered');
      setLastSyncTime(new Date());
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Sync failed';
      setSyncError(errorMessage);
      console.error('Sync error:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  /**
   * Auto-sync on interval if enabled
   */
  useEffect(() => {
    if (!isAvailable || !isSyncEnabled) {
      return;
    }

    // Initial sync
    triggerSync();

    // Set up periodic sync (every 5 minutes)
    const interval = setInterval(() => {
      triggerSync();
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [isAvailable, isSyncEnabled, user]);

  return {
    isSyncing,
    lastSyncTime,
    syncError,
    isAvailable,
    isSyncEnabled,
    triggerSync,
  };
};
