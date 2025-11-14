import { TimetableEntry, DayOfWeek } from '../../../models/TimetableEntry';
import { BaseRepository } from './BaseRepository';

export class TimetableRepository extends BaseRepository<TimetableEntry> {
  protected tableName = 'timetable_entries';

  protected getIdColumn(): string {
    return 'entry_id';
  }

  protected mapRowToEntity(row: any): TimetableEntry {
    return {
      entry_id: row.entry_id,
      user_id: row.user_id,
      course_code: row.course_code,
      course_name: row.course_name,
      day_of_week: row.day_of_week as DayOfWeek,
      start_time: row.start_time,
      end_time: row.end_time,
      venue: row.venue,
      instructor: row.instructor,
      color: row.color,
      notes: row.notes,
      created_at: row.created_at,
      updated_at: row.updated_at,
      synced: row.synced === 1,
    };
  }

  async create(entry: Omit<TimetableEntry, 'entry_id' | 'created_at' | 'updated_at' | 'synced'>): Promise<TimetableEntry> {
    const db = await this.getDb();
    const entryId = this.generateId();
    const timestamp = this.getCurrentTimestamp();

    const newEntry: TimetableEntry = {
      ...entry,
      entry_id: entryId,
      created_at: timestamp,
      updated_at: timestamp,
      synced: false,
    };

    await db.runAsync(
      `INSERT INTO timetable_entries 
       (entry_id, user_id, course_code, course_name, day_of_week, start_time, end_time, 
        venue, instructor, color, notes, created_at, updated_at, synced)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newEntry.entry_id,
        newEntry.user_id,
        newEntry.course_code,
        newEntry.course_name,
        newEntry.day_of_week,
        newEntry.start_time,
        newEntry.end_time,
        newEntry.venue,
        newEntry.instructor || null,
        newEntry.color,
        newEntry.notes || null,
        newEntry.created_at,
        newEntry.updated_at,
        newEntry.synced ? 1 : 0,
      ]
    );

    return newEntry;
  }

  async update(entryId: string, updates: Partial<TimetableEntry>): Promise<TimetableEntry | null> {
    const db = await this.getDb();
    const existing = await this.findById(entryId);
    
    if (!existing) {
      return null;
    }

    const updated: TimetableEntry = {
      ...existing,
      ...updates,
      entry_id: entryId,
      updated_at: this.getCurrentTimestamp(),
      synced: false,
    };

    await db.runAsync(
      `UPDATE timetable_entries 
       SET course_code = ?, course_name = ?, day_of_week = ?, start_time = ?, end_time = ?,
           venue = ?, instructor = ?, color = ?, notes = ?, updated_at = ?, synced = ?
       WHERE entry_id = ?`,
      [
        updated.course_code,
        updated.course_name,
        updated.day_of_week,
        updated.start_time,
        updated.end_time,
        updated.venue,
        updated.instructor || null,
        updated.color,
        updated.notes || null,
        updated.updated_at,
        updated.synced ? 1 : 0,
        entryId,
      ]
    );

    return updated;
  }

  async findByUserId(userId: string): Promise<TimetableEntry[]> {
    const db = await this.getDb();
    const result = await db.getAllAsync<any>(
      `SELECT * FROM timetable_entries WHERE user_id = ? ORDER BY day_of_week, start_time`,
      [userId]
    );
    return result.map(row => this.mapRowToEntity(row));
  }

  async findByDay(userId: string, dayOfWeek: DayOfWeek): Promise<TimetableEntry[]> {
    const db = await this.getDb();
    const result = await db.getAllAsync<any>(
      `SELECT * FROM timetable_entries WHERE user_id = ? AND day_of_week = ? ORDER BY start_time`,
      [userId, dayOfWeek]
    );
    return result.map(row => this.mapRowToEntity(row));
  }

  async markAsSynced(entryId: string): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `UPDATE timetable_entries SET synced = 1 WHERE entry_id = ?`,
      [entryId]
    );
  }
}

export const timetableRepository = new TimetableRepository();
