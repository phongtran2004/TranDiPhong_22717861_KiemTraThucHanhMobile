import * as SQLite from 'expo-sqlite';

const DB_NAME = 'movieWatchlist.db';

let db: SQLite.SQLiteDatabase | null = null;

/**
 * Mở kết nối database
 */
export const openDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (db) {
    return db;
  }
  
  try {
    db = await SQLite.openDatabaseAsync(DB_NAME);
    console.log('✅ Database connected successfully');
    return db;
  } catch (error) {
    console.error('❌ Error opening database:', error);
    throw error;
  }
};

/**
 * Đóng kết nối database
 */
export const closeDatabase = async (): Promise<void> => {
  if (db) {
    await db.closeAsync();
    db = null;
    console.log('Database connection closed');
  }
};

/**
 * Lấy instance database hiện tại
 */
export const getDatabase = (): SQLite.SQLiteDatabase => {
  if (!db) {
    throw new Error('Database not initialized. Call openDatabase first.');
  }
  return db;
};