import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import api from '../config/api';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../context/AuthContext';

export default function ConsultationsScreen({ navigation }) {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadConsultations();
  }, []);

  const loadConsultations = async () => {
    try {
      const response = await api.get('/api/consultations/');
      setConsultations(response.data);
    } catch (error) {
      console.error('Error loading consultations:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadConsultations();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return '#4CAF50';
      case 'cancelled':
        return '#F44336';
      default:
        return '#FF9800';
    }
  };

  const renderConsultation = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        // Show consultation details or navigate to video call if active
        if (item.status === 'scheduled' || item.status === 'in-progress' || item.status === 'active') {
          if (!user) return;
          const currentUserId = String(user.id || user.userId || item.patientId);
          const otherUserId = currentUserId === String(item.patientId) 
            ? String(item.doctorId) 
            : String(item.patientId);
          navigation.navigate('VideoCall', {
            consultationId: item.id,
            userId: currentUserId,
            otherUserId: otherUserId,
          });
        }
      }}
    >
      <View style={styles.cardHeader}>
        <Icon name="medical-services" size={24} color="#2196F3" />
        <View style={styles.cardContent}>
          <Text style={styles.doctorName}>Dr. {item.doctorId}</Text>
          <Text style={styles.date}>{formatDate(item.date)}</Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) },
          ]}
        >
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      {item.notes && (
        <Text style={styles.notes} numberOfLines={2}>
          {item.notes}
        </Text>
      )}
      {(item.status === 'scheduled' || item.status === 'in-progress' || item.status === 'active') && (
        <TouchableOpacity
          style={styles.joinCallButton}
          onPress={() => {
            if (!user) {
              Alert.alert('Error', 'Please login to join video call');
              return;
            }
            const currentUserId = String(user.id || user.userId || item.patientId);
            // Determine other user (if current user is patient, other is doctor, and vice versa)
            const otherUserId = currentUserId === String(item.patientId) 
              ? String(item.doctorId) 
              : String(item.patientId);
            
            navigation.navigate('VideoCall', {
              consultationId: String(item.id),
              userId: String(currentUserId),
              otherUserId: otherUserId,
            });
          }}
        >
          <Icon name="videocam" size={20} color="#2196F3" />
          <Text style={styles.joinCallText}>Join Video Call (JitsiMeet)</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={consultations}
        renderItem={renderConsultation}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="event-busy" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No consultations scheduled</Text>
          </View>
        }
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          navigation.navigate('BookConsultation');
        }}
      >
        <Icon name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  list: {
    padding: 15,
  },
  card: {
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardContent: {
    flex: 1,
    marginLeft: 15,
  },
  doctorName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  date: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  notes: {
    fontSize: 14,
    color: '#666',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 15,
  },
  joinCallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E3F2FD',
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  joinCallText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
});
