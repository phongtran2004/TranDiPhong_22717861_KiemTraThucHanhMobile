import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

const DB_NAME = 'movieWatchlist.db';

let db: SQLite.SQLiteDatabase | null = null;

// Mock database cho web (lưu trong memory)
let mockMovies: any[] = [];
let mockIdCounter = 1;

/**
 * Mở kết nối database
 */
export const openDatabase = async (): Promise<SQLite.SQLiteDatabase | null> => {
  // Nếu là web, khởi tạo mock database
  if (Platform.OS === 'web') {
    console.log('✅ Running on web - using mock database');
    mockMovies = [];
    mockIdCounter = 1;
    return null;
  }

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
  if (Platform.OS === 'web') {
    mockMovies = [];
    console.log('Mock database cleared');
    return;
  }

  if (db) {
    await db.closeAsync();
    db = null;
    console.log('Database connection closed');
  }
};

/**
 * Lấy instance database hiện tại
 */
export const getDatabase = (): SQLite.SQLiteDatabase | null => {
  if (Platform.OS === 'web') {
    return null;
  }

  if (!db) {
    throw new Error('Database not initialized. Call openDatabase first.');
  }
  return db;
};

/**
 * Tạo bảng movies nếu chưa tồn tại
 */
export const createMoviesTable = async (): Promise<void> => {
  // Web: không cần tạo bảng
  if (Platform.OS === 'web') {
    console.log('✅ Mock table initialized (web)');
    return;
  }

  const database = getDatabase();
  if (!database) return;
  
  const query = `
    CREATE TABLE IF NOT EXISTS movies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      year INTEGER,
      watched INTEGER DEFAULT 0,
      rating INTEGER,
      created_at INTEGER
    );
  `;

  try {
    await database.execAsync(query);
    console.log('✅ Movies table created successfully');
  } catch (error) {
    console.error('❌ Error creating movies table:', error);
    throw error;
  }
};

/**
 * Kiểm tra xem đã có dữ liệu mẫu chưa
 */
export const hasMovies = async (): Promise<boolean> => {
  // Web: kiểm tra mock array
  if (Platform.OS === 'web') {
    return mockMovies.length > 0;
  }

  const database = getDatabase();
  if (!database) return false;
  
  try {
    const result = await database.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM movies'
    );
    return (result?.count ?? 0) > 0;
  } catch (error) {
    console.error('❌ Error checking movies:', error);
    return false;
  }
};

/**
 * Seed dữ liệu mẫu
 */
export const seedMovies = async (): Promise<void> => {
  const sampleMovies = [
    {
      title: 'Inception',
      year: 2010,
      watched: 0,
      rating: null,
      created_at: Date.now(),
    },
    {
      title: 'Interstellar',
      year: 2014,
      watched: 0,
      rating: null,
      created_at: Date.now(),
    },
    {
      title: 'The Dark Knight',
      year: 2008,
      watched: 1,
      rating: 5,
      created_at: Date.now(),
    },
  ];

  // Web: thêm vào mock array
  if (Platform.OS === 'web') {
    sampleMovies.forEach((movie) => {
      mockMovies.push({
        id: mockIdCounter++,
        ...movie,
      });
    });
    console.log('✅ Sample movies seeded (web mock)');
    return;
  }

  // Mobile: thêm vào SQLite
  const database = getDatabase();
  if (!database) return;

  try {
    for (const movie of sampleMovies) {
      await database.runAsync(
        `INSERT INTO movies (title, year, watched, rating, created_at) 
         VALUES (?, ?, ?, ?, ?)`,
        [movie.title, movie.year, movie.watched, movie.rating, movie.created_at]
      );
    }
    console.log('✅ Sample movies seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding movies:', error);
    throw error;
  }
};

/**
 * Lấy tất cả phim (dùng cho web mock)
 */
export const getAllMovies = async (): Promise<any[]> => {
  if (Platform.OS === 'web') {
    return mockMovies;
  }

  const database = getDatabase();
  if (!database) return [];

  try {
    const result = await database.getAllAsync('SELECT * FROM movies ORDER BY created_at DESC');
    return result;
  } catch (error) {
    console.error('❌ Error getting movies:', error);
    return [];
  }
};

/**
 * Khởi tạo database: tạo bảng và seed data nếu cần
 */
export const initializeDatabase = async (): Promise<void> => {
  try {
    await openDatabase();
    await createMoviesTable();
    
    const hasData = await hasMovies();
    if (!hasData) {
      await seedMovies();
      console.log('✅ Database initialized with sample data');
    } else {
      console.log('✅ Database already has data, skipping seed');
    }
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    throw error;
  }
};

// ...existing code...

/**
 * Thêm phim mới
 */
export const addMovie = async (
  title: string,
  year: number | null,
  rating: number | null
): Promise<void> => {
  const created_at = Date.now();

  // Web: thêm vào mock array
  if (Platform.OS === 'web') {
    mockMovies.unshift({
      id: mockIdCounter++,
      title,
      year,
      watched: 0,
      rating,
      created_at,
    });
    console.log('✅ Movie added (web mock)');
    return;
  }

  // Mobile: thêm vào SQLite
  const database = getDatabase();
  if (!database) return;

  try {
    await database.runAsync(
      `INSERT INTO movies (title, year, watched, rating, created_at) 
       VALUES (?, ?, 0, ?, ?)`,
      [title, year, rating, created_at]
    );
    console.log('✅ Movie added successfully');
  } catch (error) {
    console.error('❌ Error adding movie:', error);
    throw error;
  }
};

// ...existing code...

/**
 * Toggle trạng thái watched của phim
 */
export const toggleWatched = async (id: number, currentWatched: number): Promise<void> => {
  const newWatched = currentWatched === 1 ? 0 : 1;

  // Web: cập nhật mock array
  if (Platform.OS === 'web') {
    const movieIndex = mockMovies.findIndex(m => m.id === id);
    if (movieIndex !== -1) {
      mockMovies[movieIndex].watched = newWatched;
      console.log(`✅ Movie watched toggled (web mock): ${newWatched}`);
    }
    return;
  }

  // Mobile: cập nhật SQLite
  const database = getDatabase();
  if (!database) return;

  try {
    await database.runAsync(
      'UPDATE movies SET watched = ? WHERE id = ?',
      [newWatched, id]
    );
    console.log(`✅ Movie watched toggled: ${newWatched}`);
  } catch (error) {
    console.error('❌ Error toggling watched:', error);
    throw error;
  }
};

// ...existing code...

/**
 * Cập nhật thông tin phim
 */
export const updateMovie = async (
  id: number,
  title: string,
  year: number | null,
  rating: number | null
): Promise<void> => {
  // Web: cập nhật mock array
  if (Platform.OS === 'web') {
    const movieIndex = mockMovies.findIndex(m => m.id === id);
    if (movieIndex !== -1) {
      mockMovies[movieIndex] = {
        ...mockMovies[movieIndex],
        title,
        year,
        rating,
      };
      console.log('✅ Movie updated (web mock)');
    }
    return;
  }

  // Mobile: cập nhật SQLite
  const database = getDatabase();
  if (!database) return;

  try {
    await database.runAsync(
      'UPDATE movies SET title = ?, year = ?, rating = ? WHERE id = ?',
      [title, year, rating, id]
    );
    console.log('✅ Movie updated successfully');
  } catch (error) {
    console.error('❌ Error updating movie:', error);
    throw error;
  }
};

// ...existing code...

/**
 * Xóa phim
 */
export const deleteMovie = async (id: number): Promise<void> => {
  // Web: xóa khỏi mock array
  if (Platform.OS === 'web') {
    const movieIndex = mockMovies.findIndex(m => m.id === id);
    if (movieIndex !== -1) {
      mockMovies.splice(movieIndex, 1);
      console.log('✅ Movie deleted (web mock)');
    }
    return;
  }

  // Mobile: xóa khỏi SQLite
  const database = getDatabase();
  if (!database) return;

  try {
    await database.runAsync('DELETE FROM movies WHERE id = ?', [id]);
    console.log('✅ Movie deleted successfully');
  } catch (error) {
    console.error('❌ Error deleting movie:', error);
    throw error;
  }
};

/**
 * Kiểm tra phim đã tồn tại chưa (theo title + year)
 */
export const movieExists = async (title: string, year: number | null): Promise<boolean> => {
  // Web: kiểm tra trong mock array
  if (Platform.OS === 'web') {
    return mockMovies.some(m => 
      m.title.toLowerCase() === title.toLowerCase() && m.year === year
    );
  }

  // Mobile: kiểm tra trong SQLite
  const database = getDatabase();
  if (!database) return false;

  try {
    const result = await database.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM movies WHERE LOWER(title) = LOWER(?) AND year = ?',
      [title, year || null]
    );
    return (result?.count ?? 0) > 0;
  } catch (error) {
    console.error('❌ Error checking movie exists:', error);
    return false;
  }
};

/**
 * Import nhiều phim từ API (bỏ qua trùng lặp)
 */
export const importMoviesFromAPI = async (movies: Array<{
  title: string;
  year?: number;
  rating?: number;
}>): Promise<{ imported: number; skipped: number }> => {
  let imported = 0;
  let skipped = 0;

  for (const movie of movies) {
    const exists = await movieExists(movie.title, movie.year || null);
    
    if (exists) {
      console.log(`⏭️ Skipping duplicate: ${movie.title} (${movie.year})`);
      skipped++;
      continue;
    }

    try {
      await addMovie(movie.title, movie.year || null, movie.rating || null);
      imported++;
      console.log(`✅ Imported: ${movie.title}`);
    } catch (error) {
      console.error(`❌ Error importing ${movie.title}:`, error);
      skipped++;
    }
  }

  return { imported, skipped };
};


