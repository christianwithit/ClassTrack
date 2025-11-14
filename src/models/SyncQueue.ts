export interface SyncQueueItem {
  id: string;
  entity_type: EntityType;
  entity_id: string;
  operation: SyncOperation;
  data: string; // JSON stringified entity data
  created_at: string;
  retry_count: number;
  last_error?: string;
}

export enum EntityType {
  USER = 'user',
  TIMETABLE_ENTRY = 'timetable_entry',
  ASSIGNMENT = 'assignment',
  GROUP_PROJECT = 'group_project',
  GROUP_TASK = 'group_task',
}

export enum SyncOperation {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
}
