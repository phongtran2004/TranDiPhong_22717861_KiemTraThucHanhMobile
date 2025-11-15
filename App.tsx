import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, ActivityIndicator, FlatList, SafeAreaView, TouchableOpacity, Alert, Platform } from 'react-native';
import { useEffect, useState } from 'react';
import { initializeDatabase, getAllMovies, addMovie, toggleWatched, updateMovie, deleteMovie } from './db';
import { Movie } from './types';
import MovieItem from './components/MovieItem';
import AddMovieModal from './components/AddMovieModal';
import EditMovieModal from './components/EditMovieModal';

export default function App() {
  const [dbReady, setDbReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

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

  const loadMovies = async () => {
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
  };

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
            {movies.length} {movies.length === 1 ? 'movie' : 'movies'}
          </Text>
        </View>
        
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={movies}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <MovieItem 
            movie={item} 
            onToggleWatched={handleToggleWatched}
            onEdit={handleEditMovie}
            onDelete={handleDeleteMovie}
          />
        )}
        contentContainerStyle={movies.length === 0 ? styles.emptyContainer : styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🎥</Text>
            <Text style={styles.emptyText}>Chưa có phim nào trong danh sách.</Text>
            <Text style={styles.emptySubtext}>Thêm phim đầu tiên của bạn!</Text>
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
});