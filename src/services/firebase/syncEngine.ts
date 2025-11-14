import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  deleteDoc,
  query,
  where,
  Timestamp 
} from 'firebase/firestore';
import { getFirebaseFirestore } from './firebaseConfig';
import { EntityType, SyncOperation } from '../../models/SyncQueue';

export class SyncEngine {
  private firestore;

  constructor() {
    this.firestore = getFirebaseFirestore();
  }

  isAvailable(): boolean {
    return this.firestore !== null;
  }

  /**
   * Sync a single entity to Firestore
   */
  async syncEntity(
    userId: string,
    entityType: EntityType,
    entityId: string,
    operation: SyncOperation,
    data: any
  ): Promise<boolean> {
    if (!this.firestore) {
      console.log('Firestore not available, skipping sync');
      return false;
    }

    try {
      const collectionPath = this.getCollectionPath(userId, entityType);
      const docRef = doc(this.firestore, collectionPath, entityId);

      switch (operation) {
        case SyncOperation.CREATE:
        case SyncOperation.UPDATE:
          await setDoc(docRef, {
            ...data,
            synced_at: Timestamp.now(),
          }, { merge: true });
          break;

        case SyncOperation.DELETE:
          await deleteDoc(docRef);
          break;
      }

      console.log(`Synced ${entityType} ${entityId} (${operation})`);
      return true;
    } catch (error) {
      console.error(`Failed to sync ${entityType}:`, error);
      return false;
    }
  }

  /**
   * Fetch all entities of a type from Firestore
   */
  async fetchEntities(userId: string, entityType: EntityType): Promise<any[]> {
    if (!this.firestore) {
      return [];
    }

    try {
      const collectionPath = this.getCollectionPath(userId, entityType);
      const querySnapshot = await getDocs(collection(this.firestore, collectionPath));
      
      return querySnapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id,
      }));
    } catch (error) {
      console.error(`Failed to fetch ${entityType}:`, error);
      return [];
    }
  }

  /**
   * Fetch a single entity from Firestore
   */
  async fetchEntity(userId: string, entityType: EntityType, entityId: string): Promise<any | null> {
    if (!this.firestore) {
      return null;
    }

    try {
      const collectionPath = this.getCollectionPath(userId, entityType);
      const docRef = doc(this.firestore, collectionPath, entityId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return {
          ...docSnap.data(),
          id: docSnap.id,
        };
      }
      return null;
    } catch (error) {
      console.error(`Failed to fetch ${entityType} ${entityId}:`, error);
      return null;
    }
  }

  /**
   * Get the Firestore collection path for an entity type
   */
  private getCollectionPath(userId: string, entityType: EntityType): string {
    switch (entityType) {
      case EntityType.USER:
        return `users`;
      case EntityType.TIMETABLE_ENTRY:
        return `users/${userId}/timetable_entries`;
      case EntityType.ASSIGNMENT:
        return `users/${userId}/assignments`;
      case EntityType.GROUP_PROJECT:
        return `groups`;
      case EntityType.GROUP_TASK:
        return `group_tasks`;
      default:
        throw new Error(`Unknown entity type: ${entityType}`);
    }
  }

  /**
   * Batch sync multiple entities
   */
  async batchSync(syncItems: Array<{
    userId: string;
    entityType: EntityType;
    entityId: string;
    operation: SyncOperation;
    data: any;
  }>): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const item of syncItems) {
      const result = await this.syncEntity(
        item.userId,
        item.entityType,
        item.entityId,
        item.operation,
        item.data
      );

      if (result) {
        success++;
      } else {
        failed++;
      }
    }

    return { success, failed };
  }
}

export const syncEngine = new SyncEngine();
