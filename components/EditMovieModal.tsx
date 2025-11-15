import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Movie } from '../types';

interface EditMovieModalProps {
  visible: boolean;
  movie: Movie | null;
  onClose: () => void;
  onUpdate: (id: number, title: string, year: number | null, rating: number | null) => Promise<void>;
}

export default function EditMovieModal({ visible, movie, onClose, onUpdate }: EditMovieModalProps) {
  const [title, setTitle] = useState('');
  const [year, setYear] = useState('');
  const [rating, setRating] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (movie) {
      setTitle(movie.title);
      setYear(movie.year?.toString() || '');
      setRating(movie.rating?.toString() || '');
    }
  }, [movie]);

  const resetForm = () => {
    setTitle('');
    setYear('');
    setRating('');
  };

  const validateForm = (): string | null => {
    // Validate title
    if (!title.trim()) {
      return 'Tên phim không được để trống!';
    }

    // Validate year
    if (year.trim()) {
      const yearNum = parseInt(year);
      const currentYear = new Date().getFullYear();
      
      if (isNaN(yearNum)) {
        return 'Năm phải là số!';
      }
      if (yearNum < 1900) {
        return 'Năm phải >= 1900!';
      }
      if (yearNum > currentYear) {
        return `Năm phải <= ${currentYear}!`;
      }
    }

    // Validate rating
    if (rating.trim()) {
      const ratingNum = parseInt(rating);
      
      if (isNaN(ratingNum)) {
        return 'Đánh giá phải là số!';
      }
      if (ratingNum < 1 || ratingNum > 5) {
        return 'Đánh giá phải từ 1-5!';
      }
    }

    return null;
  };

  const handleUpdate = async () => {
    if (!movie) return;

    const error = validateForm();
    if (error) {
      Alert.alert('Lỗi', error);
      return;
    }

    try {
      setLoading(true);
      const yearValue = year.trim() ? parseInt(year) : null;
      const ratingValue = rating.trim() ? parseInt(rating) : null;

      await onUpdate(movie.id, title.trim(), yearValue, ratingValue);
      
      Alert.alert('Thành công', 'Đã cập nhật phim!');
      resetForm();
      onClose();
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể cập nhật phim. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!movie) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalOverlay}
      >
        <View style={styles.modalContent}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.modalTitle}>✏️ Chỉnh sửa phim</Text>

            {/* Title Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Tên phim <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Ví dụ: Inception"
                value={title}
                onChangeText={setTitle}
                autoFocus
              />
            </View>

            {/* Year Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Năm phát hành</Text>
              <TextInput
                style={styles.input}
                placeholder="Ví dụ: 2010"
                value={year}
                onChangeText={setYear}
                keyboardType="number-pad"
                maxLength={4}
              />
              <Text style={styles.hint}>Từ 1900 đến {new Date().getFullYear()}</Text>
            </View>

            {/* Rating Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Đánh giá (1-5 sao)</Text>
              <View style={styles.ratingContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => setRating(star.toString())}
                    style={styles.starButton}
                  >
                    <Text style={styles.starText}>
                      {rating && parseInt(rating) >= star ? '⭐' : '☆'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Buttons */}
            <View style={styles.buttonGroup}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={handleClose}
                disabled={loading}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.updateButton, loading && styles.disabledButton]}
                onPress={handleUpdate}
                disabled={loading}
              >
                <Text style={styles.updateButtonText}>
                  {loading ? 'Đang cập nhật...' : 'Cập nhật'}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  required: {
    color: 'red',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  starButton: {
    padding: 8,
  },
  starText: {
    fontSize: 32,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  updateButton: {
    backgroundColor: '#FF9500',
  },
  updateButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  disabledButton: {
    opacity: 0.5,
  },
});