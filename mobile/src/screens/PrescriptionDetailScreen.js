import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import api from '../config/api';
import Icon from 'react-native-vector-icons/MaterialIcons';

export default function PrescriptionDetailScreen({ route, navigation }) {
  const { prescription } = route.params;
  const [medicines, setMedicines] = useState(prescription.medicines || []);

  const createReminders = async (medicine) => {
    try {
      // Create reminder for this medicine
      const reminderData = {
        medicineName: medicine.name,
        dosage: medicine.dosage,
        frequency: medicine.frequency,
        duration: medicine.duration,
        scheduledTime: new Date().toISOString(),
        medicineId: medicine.id || '',
        prescriptionId: prescription.id,
      };

      await api.post('/api/reminders/', reminderData);
      Alert.alert('Success', 'Reminder created successfully');
    } catch (error) {
      console.error('Error creating reminder:', error);
      Alert.alert('Error', 'Failed to create reminder');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.doctorName}>
          {prescription.doctorName || 'Doctor Name'}
        </Text>
        {prescription.hospitalName && (
          <Text style={styles.hospitalName}>{prescription.hospitalName}</Text>
        )}
        {prescription.date && (
          <Text style={styles.date}>
            {new Date(prescription.date).toLocaleDateString()}
          </Text>
        )}
      </View>

      {prescription.notes && (
        <View style={styles.notesContainer}>
          <Text style={styles.notesTitle}>Notes</Text>
          <Text style={styles.notesText}>{prescription.notes}</Text>
        </View>
      )}

      <View style={styles.medicinesContainer}>
        <Text style={styles.medicinesTitle}>Medicines ({medicines.length})</Text>
        {medicines.map((medicine, index) => (
          <View key={index} style={styles.medicineCard}>
            <View style={styles.medicineHeader}>
              <Icon name="medication" size={24} color="#2196F3" />
              <Text style={styles.medicineName}>{medicine.name}</Text>
            </View>
            <View style={styles.medicineDetails}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Dosage:</Text>
                <Text style={styles.detailValue}>{medicine.dosage}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Frequency:</Text>
                <Text style={styles.detailValue}>{medicine.frequency}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Duration:</Text>
                <Text style={styles.detailValue}>{medicine.duration}</Text>
              </View>
              {medicine.instructions && (
                <Text style={styles.instructions}>{medicine.instructions}</Text>
              )}
            </View>
            <TouchableOpacity
              style={styles.reminderButton}
              onPress={() => createReminders(medicine)}
            >
              <Icon name="notifications-active" size={20} color="#fff" />
              <Text style={styles.reminderButtonText}>Set Reminder</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  doctorName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  hospitalName: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  date: {
    fontSize: 14,
    color: '#999',
    marginTop: 5,
  },
  notesContainer: {
    backgroundColor: '#fff',
    padding: 15,
    marginTop: 10,
    marginHorizontal: 15,
    borderRadius: 8,
  },
  notesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  notesText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  medicinesContainer: {
    padding: 15,
  },
  medicinesTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  medicineCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  medicineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  medicineName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 10,
  },
  medicineDetails: {
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    width: 100,
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    flex: 1,
  },
  instructions: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  reminderButton: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  reminderButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
