export interface Assignment {
  assignment_id: string;
  user_id: string;
  course_code: string;
  course_name: string;
  title: string;
  description?: string;
  due_date: string; // ISO 8601 format
  priority: Priority;
  status: AssignmentStatus;
  reminder_sent: boolean;
  created_at: string;
  updated_at: string;
  synced: boolean;
}

export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

export enum AssignmentStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  OVERDUE = 'overdue',
}

export const PRIORITY_COLORS = {
  [Priority.LOW]: '#10B981', // green
  [Priority.MEDIUM]: '#F59E0B', // yellow
  [Priority.HIGH]: '#EF4444', // red
};

export const STATUS_COLORS = {
  [AssignmentStatus.PENDING]: '#6B7280', // gray
  [AssignmentStatus.IN_PROGRESS]: '#3B82F6', // blue
  [AssignmentStatus.COMPLETED]: '#10B981', // green
  [AssignmentStatus.OVERDUE]: '#EF4444', // red
};
