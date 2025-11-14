import * as SQLite from 'expo-sqlite';

const DATABASE_NAME = 'classtrack.db';

let db: SQLite.SQLiteDatabase | null = null;

export const getDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (db) {
    return db;
  }

  db = await SQLite.openDatabaseAsync(DATABASE_NAME);
  await initializeDatabase(db);
  return db;
};

const initializeDatabase = async (database: SQLite.SQLiteDatabase) => {
  try {
    // Enable foreign keys
    await database.execAsync('PRAGMA foreign_keys = ON;');

    // Create users table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS users (
        user_id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT,
        university TEXT,
        program TEXT,
        semester TEXT,
        preferences TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);

    // Create timetable_entries table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS timetable_entries (
        entry_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        course_code TEXT NOT NULL,
        course_name TEXT NOT NULL,
        day_of_week INTEGER NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        venue TEXT NOT NULL,
        instructor TEXT,
        color TEXT NOT NULL,
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        synced INTEGER DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_timetable_user ON timetable_entries(user_id);
      CREATE INDEX IF NOT EXISTS idx_timetable_day ON timetable_entries(day_of_week);
    `);

    // Create assignments table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS assignments (
        assignment_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        course_code TEXT NOT NULL,
        course_name TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        due_date TEXT NOT NULL,
        priority TEXT NOT NULL,
        status TEXT NOT NULL,
        reminder_sent INTEGER DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        synced INTEGER DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_assignments_user ON assignments(user_id);
      CREATE INDEX IF NOT EXISTS idx_assignments_due_date ON assignments(due_date);
      CREATE INDEX IF NOT EXISTS idx_assignments_status ON assignments(status);
    `);

    // Create groups table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS groups (
        group_id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        course_code TEXT,
        invite_code TEXT NOT NULL UNIQUE,
        created_by TEXT NOT NULL,
        members TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        synced INTEGER DEFAULT 0
      );
      CREATE INDEX IF NOT EXISTS idx_groups_invite ON groups(invite_code);
    `);

    // Create group_tasks table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS group_tasks (
        task_id TEXT PRIMARY KEY,
        group_id TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        assignee_id TEXT,
        assignee_name TEXT,
        due_date TEXT,
        status TEXT NOT NULL,
        priority TEXT NOT NULL,
        created_by TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        synced INTEGER DEFAULT 0,
        FOREIGN KEY (group_id) REFERENCES groups(group_id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_group_tasks_group ON group_tasks(group_id);
      CREATE INDEX IF NOT EXISTS idx_group_tasks_assignee ON group_tasks(assignee_id);
    `);

    // Create course_templates table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS course_templates (
        template_id TEXT PRIMARY KEY,
        university TEXT NOT NULL,
        program TEXT NOT NULL,
        semester TEXT NOT NULL,
        year INTEGER NOT NULL,
        entries TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_templates_university ON course_templates(university, program, semester);
    `);

    // Create sync_queue table
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS sync_queue (
        id TEXT PRIMARY KEY,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        operation TEXT NOT NULL,
        data TEXT NOT NULL,
        created_at TEXT NOT NULL,
        retry_count INTEGER DEFAULT 0,
        last_error TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_sync_queue_entity ON sync_queue(entity_type, entity_id);
    `);

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

export const closeDatabase = async () => {
  if (db) {
    await db.closeAsync();
    db = null;
  }
};

export const resetDatabase = async () => {
  if (db) {
    await db.closeAsync();
    db = null;
  }
  // Note: In production, you'd want to implement proper database deletion
  // For now, we'll just reinitialize
  await getDatabase();
};
