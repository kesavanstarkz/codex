import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import api from '../config/api';

export default function BookConsultationScreen({ navigation }) {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDoctors();
  }, []);

  const loadDoctors = async () => {
    try {
      // Try to get doctors from API
      const response = await api.get('/api/consultations/doctors');
      setDoctors(response.data || []);
      console.log('Loaded doctors:', response.data);
    } catch (error) {
      console.log('Doctors endpoint not available, using manual entry:', error);
      setDoctors([]); // Allow manual doctor ID entry if endpoint fails
    }
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleBookConsultation = async () => {
    if (!selectedDoctor) {
      Alert.alert('Error', 'Please select a doctor or enter a doctor ID');
      return;
    }

    if (!date || date < new Date()) {
      Alert.alert('Error', 'Please select a future date and time');
      return;
    }

    setLoading(true);
    try {
      const doctorId = selectedDoctor;

      const response = await api.post('/api/consultations/', {
        doctorId: doctorId,
        date: date.toISOString(),
        notes: notes.trim() || undefined,
      });

      Alert.alert(
        'Success',
        'Consultation booked successfully!',
        [
          {
            text: 'OK',
            onPress: () => {
              navigation.goBack();
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error booking consultation:', error);
      const errorMessage =
        error.response?.data?.detail || error.message || 'Failed to book consultation';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Book Consultation</Text>

        {/* Doctor Selection */}
        <View style={styles.section}>
          <Text style={styles.label}>Select Doctor *</Text>
          
          {doctors.length > 0 ? (
            <View style={styles.doctorsList}>
              {doctors.map((doctor) => (
                <TouchableOpacity
                  key={doctor.id}
                  style={[
                    styles.doctorCard,
                    selectedDoctor === doctor.id && styles.doctorCardSelected,
                  ]}
                  onPress={() => setSelectedDoctor(doctor.id)}
                >
                  <View style={styles.doctorInfo}>
                    <Icon name="person" size={24} color="#2196F3" />
                    <View style={styles.doctorDetails}>
                      <Text style={styles.doctorName}>
                        {doctor.name || 'Dr. ' + (doctor.email?.split('@')[0] || 'Doctor')}
                      </Text>
                      {doctor.specialization && (
                        <Text style={styles.doctorSpecialization}>
                          {doctor.specialization}
                        </Text>
                      )}
                      {doctor.email && (
                        <Text style={styles.doctorEmail}>{doctor.email}</Text>
                      )}
                    </View>
                  </View>
                  {selectedDoctor === doctor.id && (
                    <Icon name="check-circle" size={24} color="#4CAF50" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <>
              <TextInput
                style={styles.input}
                placeholder="Enter doctor ID (e.g., 507f1f77bcf86cd799439011)"
                value={selectedDoctor || ''}
                onChangeText={setSelectedDoctor}
              />
              <Text style={styles.hint}>
                Enter the doctor's ID from your system. Contact admin if needed.
              </Text>
            </>
          )}
        </View>

        {/* Date and Time Selection */}
        <View style={styles.section}>
          <Text style={styles.label}>Date & Time *</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Icon name="calendar-today" size={20} color="#2196F3" />
            <Text style={styles.dateText}>
              {date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="datetime"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleDateChange}
              minimumDate={new Date()}
            />
          )}
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.label}>Notes (Optional)</Text>
          <TextInput
            style={[styles.input, styles.notesInput]}
            placeholder="Add any notes or symptoms..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Book Button */}
        <TouchableOpacity
          style={[styles.bookButton, loading && styles.bookButtonDisabled]}
          onPress={handleBookConsultation}
          disabled={loading}
        >
          <Icon name="calendar-today" size={20} color="#fff" />
          <Text style={styles.bookButtonText}>
            {loading ? 'Booking...' : 'Book Consultation'}
          </Text>
        </TouchableOpacity>

        {/* Info */}
        <View style={styles.infoBox}>
          <Icon name="info" size={20} color="#2196F3" />
          <Text style={styles.infoText}>
            Once booked, you can join the video call from the Consultations tab.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
  },
  notesInput: {
    height: 100,
    paddingTop: 12,
  },
  hint: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    fontStyle: 'italic',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    gap: 10,
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
  bookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 8,
    marginTop: 10,
    gap: 8,
  },
  bookButtonDisabled: {
    backgroundColor: '#ccc',
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginTop: 20,
    gap: 10,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#1976D2',
  },
  doctorsList: {
    gap: 12,
  },
  doctorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
  },
  doctorCardSelected: {
    borderColor: '#2196F3',
    backgroundColor: '#E3F2FD',
  },
  doctorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  doctorDetails: {
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  doctorSpecialization: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  doctorEmail: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
});
