import { Priority } from './Assignment';

export interface GroupProject {
  group_id: string;
  name: string;
  description?: string;
  course_code?: string;
  invite_code: string;
  created_by: string;
  members: GroupMember[];
  created_at: string;
  updated_at: string;
  synced: boolean;
}

export interface GroupMember {
  user_id: string;
  name: string;
  email?: string;
  role: MemberRole;
  joined_at: string;
}

export enum MemberRole {
  ADMIN = 'admin',
  MEMBER = 'member',
}

export interface GroupTask {
  task_id: string;
  group_id: string;
  title: string;
  description?: string;
  assignee_id?: string;
  assignee_name?: string;
  due_date?: string; // ISO 8601 format
  status: TaskStatus;
  priority: Priority;
  created_by: string;
  created_at: string;
  updated_at: string;
  synced: boolean;
}

export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}
