import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Movie } from '../types';

interface MovieItemProps {
  movie: Movie;
  onToggleWatched: (movie: Movie) => void;
  onEdit: (movie: Movie) => void;
  onDelete: (movie: Movie) => void;
}

export default function MovieItem({ movie, onToggleWatched, onEdit, onDelete }: MovieItemProps) {
  return (
    <View style={[styles.container, movie.watched === 1 && styles.watchedContainer]}>
      <TouchableOpacity
        style={styles.content}
        onPress={() => onToggleWatched(movie)}
        activeOpacity={0.7}
      >
        <View style={styles.header}>
          <Text style={[styles.title, movie.watched === 1 && styles.watchedTitle]}>
            {movie.title}
          </Text>
          {movie.watched === 1 && (
            <View style={styles.watchedBadge}>
              <Text style={styles.watchedBadgeText}>✓ Watched</Text>
            </View>
          )}
        </View>
        
        <View style={styles.details}>
          {movie.year && (
            <Text style={[styles.year, movie.watched === 1 && styles.watchedText]}>
              📅 {movie.year}
            </Text>
          )}
          
          {movie.rating && (
            <Text style={[styles.rating, movie.watched === 1 && styles.watchedText]}>
              {'⭐'.repeat(movie.rating)} ({movie.rating}/5)
            </Text>
          )}
        </View>

        <Text style={styles.tapHint}>
          {movie.watched === 1 ? '👆 Tap to mark as unwatched' : '👆 Tap to mark as watched'}
        </Text>
      </TouchableOpacity>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => onEdit(movie)}
        >
          <Text style={styles.editButtonText}>✏️ Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => onDelete(movie)}
        >
          <Text style={styles.deleteButtonText}>🗑️ Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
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
    overflow: 'hidden',
  },
  watchedContainer: {
    backgroundColor: '#f8f9fa',
    borderColor: '#28a745',
    borderWidth: 2,
    opacity: 0.7,
  },
  content: {
    padding: 16,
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
    backgroundColor: '#d4edda',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#28a745',
  },
  watchedBadgeText: {
    fontSize: 12,
    color: '#28a745',
    fontWeight: '600',
  },
  details: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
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
  watchedText: {
    opacity: 0.6,
  },
  tapHint: {
    fontSize: 11,
    color: '#999',
    fontStyle: 'italic',
    marginTop: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButton: {
    backgroundColor: '#FF9500',
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
});