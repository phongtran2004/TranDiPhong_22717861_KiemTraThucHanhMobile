import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, ActivityIndicator, FlatList, SafeAreaView, TouchableOpacity, Alert, Platform, TextInput } from 'react-native';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { initializeDatabase, getAllMovies, addMovie, toggleWatched, updateMovie, deleteMovie, importMoviesFromAPI } from './db';
import { Movie } from './types';
import MovieItem from './components/MovieItem';
import AddMovieModal from './components/AddMovieModal';
import EditMovieModal from './components/EditMovieModal';
import { fetchSuggestedMovies } from './api';

export default function App() {
  const [dbReady, setDbReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [watchedFilter, setWatchedFilter] = useState<'all' | 'watched' | 'unwatched'>('all');
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    const setupDatabase = async () => {
      try {
        await initializeDatabase();
        setDbReady(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        console.error('Failed to initialize database:', err);
      }
    };

    setupDatabase();
  }, []);

  useEffect(() => {
    if (dbReady) {
      loadMovies();
    }
  }, [dbReady]);

  const loadMovies = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAllMovies();
      setMovies(data);
      console.log(`✅ Loaded ${data.length} movies`);
    } catch (err) {
      console.error('Error loading movies:', err);
      setError('Failed to load movies');
    } finally {
      setLoading(false);
    }
  }, []);

  // Filter và search movies với useMemo
  const filteredMovies = useMemo(() => {
    let result = [...movies];

    // Filter by watched status
    if (watchedFilter === 'watched') {
      result = result.filter(m => m.watched === 1);
    } else if (watchedFilter === 'unwatched') {
      result = result.filter(m => m.watched === 0);
    }

    // Search by title
    if (searchQuery.trim()) {
      result = result.filter(m => 
        m.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return result;
  }, [movies, searchQuery, watchedFilter]);

  const handleAddMovie = async (title: string, year: number | null, rating: number | null) => {
    await addMovie(title, year, rating);
    await loadMovies();
  };

  const handleToggleWatched = async (movie: Movie) => {
    try {
      await toggleWatched(movie.id, movie.watched);
      await loadMovies();
    } catch (err) {
      console.error('Error toggling watched:', err);
    }
  };

  const handleEditMovie = (movie: Movie) => {
    setSelectedMovie(movie);
    setEditModalVisible(true);
  };

  const handleUpdateMovie = async (id: number, title: string, year: number | null, rating: number | null) => {
    await updateMovie(id, title, year, rating);
    await loadMovies();
  };

  const handleDeleteMovie = (movie: Movie) => {
    console.log('🗑️ Delete button clicked for:', movie.title);
    
    // Trên WEB: dùng window.confirm
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(
        `⚠️ Xác nhận xóa\n\nBạn có chắc chắn muốn xóa phim "${movie.title}"?\n\nHành động này không thể hoàn tác.`
      );
      
      if (confirmed) {
        performDelete(movie);
      }
      return;
    }

    // MOBILE: dùng Alert.alert
    Alert.alert(
      '⚠️ Xác nhận xóa',
      `Bạn có chắc chắn muốn xóa phim "${movie.title}"?\n\nHành động này không thể hoàn tác.`,
      [
        {
          text: 'Hủy',
          style: 'cancel',
        },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => performDelete(movie),
        },
      ]
    );
  };

  const performDelete = async (movie: Movie) => {
    console.log('🗑️ Deleting movie:', movie.id, movie.title);
    try {
      await deleteMovie(movie.id);
      console.log('✅ Movie deleted from DB');
      
      await loadMovies();
      console.log('✅ Movies reloaded');
      
      // Hiển thị thông báo thành công
      if (Platform.OS === 'web') {
        alert('✅ Đã xóa phim thành công!');
      } else {
        Alert.alert('✅ Thành công', 'Đã xóa phim!');
      }
    } catch (err) {
      console.error('❌ Error deleting movie:', err);
      
      // Hiển thị thông báo lỗi
      if (Platform.OS === 'web') {
        alert('❌ Không thể xóa phim. Vui lòng thử lại!');
      } else {
        Alert.alert('❌ Lỗi', 'Không thể xóa phim. Vui lòng thử lại!');
      }
    }
  };

  const handleImportMovies = async () => {
    try {
      setImporting(true);
      console.log('🔄 Fetching suggested movies from API...');
      
      const suggestedMovies = await fetchSuggestedMovies();
      console.log(`📥 Fetched ${suggestedMovies.length} movies`);
      
      const result = await importMoviesFromAPI(suggestedMovies);
      
      await loadMovies();
      
      const message = `✅ Import hoàn tất!\n\n` +
        `Đã thêm: ${result.imported} phim\n` +
        `Bỏ qua (trùng): ${result.skipped} phim`;
      
      if (Platform.OS === 'web') {
        alert(message);
      } else {
        Alert.alert('🎬 Import Thành Công', message);
      }
    } catch (err) {
      console.error('❌ Error importing movies:', err);
      
      const errorMsg = '❌ Không thể import phim. Vui lòng thử lại!';
      if (Platform.OS === 'web') {
        alert(errorMsg);
      } else {
        Alert.alert('Lỗi', errorMsg);
      }
    } finally {
      setImporting(false);
    }
  };

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.errorText}>❌ {error}</Text>
        </View>
        <StatusBar style="auto" />
      </SafeAreaView>
    );
  }

  if (!dbReady || loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading movies...</Text>
        </View>
        <StatusBar style="auto" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>🎬 Movie Watchlist</Text>
          <Text style={styles.headerSubtitle}>
            {filteredMovies.length} / {movies.length} {movies.length === 1 ? 'movie' : 'movies'}
          </Text>
        </View>
        
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 Search movies..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
        />
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, watchedFilter === 'all' && styles.filterButtonActive]}
          onPress={() => setWatchedFilter('all')}
        >
          <Text style={[styles.filterButtonText, watchedFilter === 'all' && styles.filterButtonTextActive]}>
            All ({movies.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterButton, watchedFilter === 'unwatched' && styles.filterButtonActive]}
          onPress={() => setWatchedFilter('unwatched')}
        >
          <Text style={[styles.filterButtonText, watchedFilter === 'unwatched' && styles.filterButtonTextActive]}>
            📋 Unwatched ({movies.filter(m => m.watched === 0).length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterButton, watchedFilter === 'watched' && styles.filterButtonActive]}
          onPress={() => setWatchedFilter('watched')}
        >
          <Text style={[styles.filterButtonText, watchedFilter === 'watched' && styles.filterButtonTextActive]}>
            ✓ Watched ({movies.filter(m => m.watched === 1).length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Import Button */}
      <View style={styles.importContainer}>
        <TouchableOpacity
          style={[styles.importButton, importing && styles.importButtonDisabled]}
          onPress={handleImportMovies}
          disabled={importing}
        >
          {importing ? (
            <>
              <ActivityIndicator size="small" color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.importButtonText}>Importing...</Text>
            </>
          ) : (
            <>
              <Text style={styles.importButtonIcon}>📥</Text>
              <Text style={styles.importButtonText}>Import từ API</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredMovies}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <MovieItem 
            movie={item} 
            onToggleWatched={handleToggleWatched}
            onEdit={handleEditMovie}
            onDelete={handleDeleteMovie}
          />
        )}
        contentContainerStyle={filteredMovies.length === 0 ? styles.emptyContainer : styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🎥</Text>
            <Text style={styles.emptyText}>
              {searchQuery.trim() || watchedFilter !== 'all' 
                ? 'No movies found matching your criteria.' 
                : 'Chưa có phim nào trong danh sách.'}
            </Text>
            <Text style={styles.emptySubtext}>
              {searchQuery.trim() || watchedFilter !== 'all' 
                ? 'Try adjusting your search or filter.' 
                : 'Thêm phim đầu tiên của bạn!'}
            </Text>
          </View>
        }
      />

      <AddMovieModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onAdd={handleAddMovie}
      />

      <EditMovieModal
        visible={editModalVisible}
        movie={selectedMovie}
        onClose={() => {
          setEditModalVisible(false);
          setSelectedMovie(null);
        }}
        onUpdate={handleUpdateMovie}
      />
      
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  addButton: {
    backgroundColor: '#007AFF',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  addButtonText: {
    fontSize: 32,
    color: '#fff',
    fontWeight: 'bold',
    marginTop: -3,
  },
  listContent: {
    paddingVertical: 8,
    paddingBottom: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 18,
    color: 'red',
    textAlign: 'center',
    fontWeight: '600',
  },
  searchContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  importContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  importButton: {
    backgroundColor: '#34C759',
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  importButtonDisabled: {
    opacity: 0.6,
  },
  importButtonIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  importButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});