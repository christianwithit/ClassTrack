import { User, UserPreferences, DEFAULT_USER_PREFERENCES } from '../../../models/User';
import { BaseRepository } from './BaseRepository';

export class UserRepository extends BaseRepository<User> {
  protected tableName = 'users';

  protected getIdColumn(): string {
    return 'user_id';
  }

  protected mapRowToEntity(row: any): User {
    return {
      user_id: row.user_id,
      name: row.name,
      email: row.email,
      university: row.university,
      program: row.program,
      semester: row.semester,
      preferences: JSON.parse(row.preferences) as UserPreferences,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  async create(user: Omit<User, 'user_id' | 'created_at' | 'updated_at'>): Promise<User> {
    const db = await this.getDb();
    const userId = this.generateId();
    const timestamp = this.getCurrentTimestamp();

    const newUser: User = {
      ...user,
      user_id: userId,
      created_at: timestamp,
      updated_at: timestamp,
    };

    await db.runAsync(
      `INSERT INTO users (user_id, name, email, university, program, semester, preferences, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newUser.user_id,
        newUser.name,
        newUser.email || null,
        newUser.university || null,
        newUser.program || null,
        newUser.semester || null,
        JSON.stringify(newUser.preferences),
        newUser.created_at,
        newUser.updated_at,
      ]
    );

    return newUser;
  }

  async update(userId: string, updates: Partial<User>): Promise<User | null> {
    const db = await this.getDb();
    const existing = await this.findById(userId);
    
    if (!existing) {
      return null;
    }

    const updated: User = {
      ...existing,
      ...updates,
      user_id: userId,
      updated_at: this.getCurrentTimestamp(),
    };

    await db.runAsync(
      `UPDATE users 
       SET name = ?, email = ?, university = ?, program = ?, semester = ?, 
           preferences = ?, updated_at = ?
       WHERE user_id = ?`,
      [
        updated.name,
        updated.email || null,
        updated.university || null,
        updated.program || null,
        updated.semester || null,
        JSON.stringify(updated.preferences),
        updated.updated_at,
        userId,
      ]
    );

    return updated;
  }

  async getCurrentUser(): Promise<User | null> {
    const db = await this.getDb();
    const result = await db.getFirstAsync<any>(
      `SELECT * FROM users LIMIT 1`
    );
    return result ? this.mapRowToEntity(result) : null;
  }

  async createDefaultUser(): Promise<User> {
    return this.create({
      name: 'Student',
      preferences: DEFAULT_USER_PREFERENCES,
    });
  }
}

export const userRepository = new UserRepository();
