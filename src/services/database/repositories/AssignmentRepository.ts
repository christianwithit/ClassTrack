import { Assignment, Priority, AssignmentStatus } from '../../../models/Assignment';
import { BaseRepository } from './BaseRepository';

export class AssignmentRepository extends BaseRepository<Assignment> {
  protected tableName = 'assignments';

  protected getIdColumn(): string {
    return 'assignment_id';
  }

  protected mapRowToEntity(row: any): Assignment {
    return {
      assignment_id: row.assignment_id,
      user_id: row.user_id,
      course_code: row.course_code,
      course_name: row.course_name,
      title: row.title,
      description: row.description,
      due_date: row.due_date,
      priority: row.priority as Priority,
      status: row.status as AssignmentStatus,
      reminder_sent: row.reminder_sent === 1,
      created_at: row.created_at,
      updated_at: row.updated_at,
      synced: row.synced === 1,
    };
  }

  async create(assignment: Omit<Assignment, 'assignment_id' | 'created_at' | 'updated_at' | 'synced' | 'reminder_sent'>): Promise<Assignment> {
    const db = await this.getDb();
    const assignmentId = this.generateId();
    const timestamp = this.getCurrentTimestamp();

    const newAssignment: Assignment = {
      ...assignment,
      assignment_id: assignmentId,
      reminder_sent: false,
      created_at: timestamp,
      updated_at: timestamp,
      synced: false,
    };

    await db.runAsync(
      `INSERT INTO assignments 
       (assignment_id, user_id, course_code, course_name, title, description, due_date, 
        priority, status, reminder_sent, created_at, updated_at, synced)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newAssignment.assignment_id,
        newAssignment.user_id,
        newAssignment.course_code,
        newAssignment.course_name,
        newAssignment.title,
        newAssignment.description || null,
        newAssignment.due_date,
        newAssignment.priority,
        newAssignment.status,
        newAssignment.reminder_sent ? 1 : 0,
        newAssignment.created_at,
        newAssignment.updated_at,
        newAssignment.synced ? 1 : 0,
      ]
    );

    return newAssignment;
  }

  async update(assignmentId: string, updates: Partial<Assignment>): Promise<Assignment | null> {
    const db = await this.getDb();
    const existing = await this.findById(assignmentId);
    
    if (!existing) {
      return null;
    }

    const updated: Assignment = {
      ...existing,
      ...updates,
      assignment_id: assignmentId,
      updated_at: this.getCurrentTimestamp(),
      synced: false,
    };

    await db.runAsync(
      `UPDATE assignments 
       SET course_code = ?, course_name = ?, title = ?, description = ?, due_date = ?,
           priority = ?, status = ?, reminder_sent = ?, updated_at = ?, synced = ?
       WHERE assignment_id = ?`,
      [
        updated.course_code,
        updated.course_name,
        updated.title,
        updated.description || null,
        updated.due_date,
        updated.priority,
        updated.status,
        updated.reminder_sent ? 1 : 0,
        updated.updated_at,
        updated.synced ? 1 : 0,
        assignmentId,
      ]
    );

    return updated;
  }

  async findByUserId(userId: string): Promise<Assignment[]> {
    const db = await this.getDb();
    const result = await db.getAllAsync<any>(
      `SELECT * FROM assignments WHERE user_id = ? ORDER BY due_date ASC`,
      [userId]
    );
    return result.map(row => this.mapRowToEntity(row));
  }

  async findByStatus(userId: string, status: AssignmentStatus): Promise<Assignment[]> {
    const db = await this.getDb();
    const result = await db.getAllAsync<any>(
      `SELECT * FROM assignments WHERE user_id = ? AND status = ? ORDER BY due_date ASC`,
      [userId, status]
    );
    return result.map(row => this.mapRowToEntity(row));
  }

  async findUpcoming(userId: string, daysAhead: number = 7): Promise<Assignment[]> {
    const db = await this.getDb();
    const now = new Date();
    const future = new Date();
    future.setDate(future.getDate() + daysAhead);

    const result = await db.getAllAsync<any>(
      `SELECT * FROM assignments 
       WHERE user_id = ? 
       AND status != ? 
       AND due_date BETWEEN ? AND ?
       ORDER BY due_date ASC`,
      [userId, AssignmentStatus.COMPLETED, now.toISOString(), future.toISOString()]
    );
    return result.map(row => this.mapRowToEntity(row));
  }

  async findOverdue(userId: string): Promise<Assignment[]> {
    const db = await this.getDb();
    const now = new Date().toISOString();

    const result = await db.getAllAsync<any>(
      `SELECT * FROM assignments 
       WHERE user_id = ? 
       AND status != ? 
       AND due_date < ?
       ORDER BY due_date ASC`,
      [userId, AssignmentStatus.COMPLETED, now]
    );
    return result.map(row => this.mapRowToEntity(row));
  }

  async markAsSynced(assignmentId: string): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `UPDATE assignments SET synced = 1 WHERE assignment_id = ?`,
      [assignmentId]
    );
  }

  async markReminderSent(assignmentId: string): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `UPDATE assignments SET reminder_sent = 1 WHERE assignment_id = ?`,
      [assignmentId]
    );
  }
}

export const assignmentRepository = new AssignmentRepository();
