import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Movie } from '../types';

interface MovieItemProps {
  movie: Movie;
}

export default function MovieItem({ movie }: MovieItemProps) {
  return (
    <View style={[styles.container, movie.watched === 1 && styles.watchedContainer]}>
      <View style={styles.header}>
        <Text style={[styles.title, movie.watched === 1 && styles.watchedTitle]}>
          {movie.title}
        </Text>
        {movie.watched === 1 && (
          <Text style={styles.watchedBadge}>✓ Watched</Text>
        )}
      </View>
      
      <View style={styles.details}>
        {movie.year && (
          <Text style={styles.year}>📅 {movie.year}</Text>
        )}
        
        {movie.rating && (
          <Text style={styles.rating}>
            {'⭐'.repeat(movie.rating)} ({movie.rating}/5)
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  watchedContainer: {
    backgroundColor: '#f8f9fa',
    opacity: 0.85,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  watchedTitle: {
    color: '#666',
    textDecorationLine: 'line-through',
  },
  watchedBadge: {
    fontSize: 12,
    color: '#28a745',
    backgroundColor: '#d4edda',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    fontWeight: '600',
  },
  details: {
    flexDirection: 'row',
    gap: 16,
  },
  year: {
    fontSize: 14,
    color: '#666',
  },
  rating: {
    fontSize: 14,
    color: '#ffa500',
    fontWeight: '600',
  },
});