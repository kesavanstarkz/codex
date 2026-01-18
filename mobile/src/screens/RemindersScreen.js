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

export default function RemindersScreen() {
  const [reminders, setReminders] = useState([]);
  const [stats, setStats] = useState({});
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [remindersRes, statsRes] = await Promise.all([
        api.get('/api/reminders/?upcoming=true'),
        api.get('/api/reminders/stats'),
      ]);
      setReminders(remindersRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error loading reminders:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const markAsTaken = async (reminderId) => {
    try {
      await api.patch(`/api/reminders/${reminderId}`, { isTaken: true });
      Alert.alert('Success', 'Medicine marked as taken');
      loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to update reminder');
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const renderReminder = ({ item }) => (
    <TouchableOpacity
      style={[styles.card, item.isTaken && styles.cardTaken]}
      onPress={() => !item.isTaken && markAsTaken(item.id)}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.iconContainer, item.isTaken && styles.iconContainerTaken]}>
          <Icon
            name={item.isTaken ? 'check-circle' : 'schedule'}
            size={24}
            color={item.isTaken ? '#4CAF50' : '#2196F3'}
          />
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.medicineName}>{item.medicineName}</Text>
          <Text style={styles.dosage}>{item.dosage}</Text>
        </View>
        {item.isTaken && (
          <Icon name="check" size={24} color="#4CAF50" />
        )}
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.time}>
          {formatDate(item.scheduledTime)} at {formatTime(item.scheduledTime)}
        </Text>
        <Text style={styles.frequency}>{item.frequency}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.adherenceRate || 0}%</Text>
          <Text style={styles.statLabel}>Adherence</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.upcoming || 0}</Text>
          <Text style={styles.statLabel}>Upcoming</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.missed || 0}</Text>
          <Text style={styles.statLabel}>Missed</Text>
        </View>
      </View>

      <FlatList
        data={reminders}
        renderItem={renderReminder}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="notifications-off" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No upcoming reminders</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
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
  cardTaken: {
    opacity: 0.6,
    backgroundColor: '#f0f0f0',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainerTaken: {
    backgroundColor: '#E8F5E9',
  },
  cardContent: {
    flex: 1,
    marginLeft: 15,
  },
  medicineName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  dosage: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  time: {
    fontSize: 12,
    color: '#999',
  },
  frequency: {
    fontSize: 12,
    color: '#2196F3',
    fontWeight: '500',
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
});
