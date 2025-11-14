import * as SQLite from 'expo-sqlite';
import { getDatabase } from '../database';

export abstract class BaseRepository<T> {
  protected abstract tableName: string;

  protected async getDb(): Promise<SQLite.SQLiteDatabase> {
    return await getDatabase();
  }

  protected generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  protected getCurrentTimestamp(): string {
    return new Date().toISOString();
  }

  async findAll(): Promise<T[]> {
    const db = await this.getDb();
    const result = await db.getAllAsync<any>(`SELECT * FROM ${this.tableName}`);
    return result.map(row => this.mapRowToEntity(row));
  }

  async findById(id: string): Promise<T | null> {
    const db = await this.getDb();
    const result = await db.getFirstAsync<any>(
      `SELECT * FROM ${this.tableName} WHERE ${this.getIdColumn()} = ?`,
      [id]
    );
    return result ? this.mapRowToEntity(result) : null;
  }

  async deleteById(id: string): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `DELETE FROM ${this.tableName} WHERE ${this.getIdColumn()} = ?`,
      [id]
    );
  }

  async deleteAll(): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(`DELETE FROM ${this.tableName}`);
  }

  protected abstract mapRowToEntity(row: any): T;
  protected abstract getIdColumn(): string;
}
