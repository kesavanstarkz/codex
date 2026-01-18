import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import api from '../config/api';
import Icon from 'react-native-vector-icons/MaterialIcons';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    prescriptions: 0,
    reminders: 0,
    healthAlerts: 0,
  });
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [prescriptionsRes, remindersRes, healthRes] = await Promise.all([
        api.get('/api/prescriptions/'),
        api.get('/api/reminders/'),
        api.get('/api/health/alerts'),
      ]);

      setStats({
        prescriptions: prescriptionsRes.data.length,
        reminders: remindersRes.data.filter((r) => !r.isTaken).length,
        healthAlerts: healthRes.data.filter((a) => a.severity === 'critical').length,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {user?.name || 'User'}!</Text>
        <Text style={styles.subtitle}>Welcome to your health dashboard</Text>
      </View>

      <View style={styles.statsContainer}>
        <TouchableOpacity
          style={styles.statCard}
          onPress={() => navigation.navigate('Prescriptions')}
        >
          <Icon name="description" size={40} color="#2196F3" />
          <Text style={styles.statNumber}>{stats.prescriptions}</Text>
          <Text style={styles.statLabel}>Prescriptions</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.statCard}
          onPress={() => navigation.navigate('Reminders')}
        >
          <Icon name="notifications" size={40} color="#FF9800" />
          <Text style={styles.statNumber}>{stats.reminders}</Text>
          <Text style={styles.statLabel}>Upcoming</Text>
        </TouchableOpacity>
      </View>

      {stats.healthAlerts > 0 && (
        <View style={styles.alertCard}>
          <Icon name="warning" size={30} color="#F44336" />
          <View style={styles.alertContent}>
            <Text style={styles.alertTitle}>Health Alert</Text>
            <Text style={styles.alertText}>
              You have {stats.healthAlerts} critical health alert(s)
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Health')}
            style={styles.alertButton}
          >
            <Text style={styles.alertButtonText}>View</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('AddPrescription')}
        >
          <Icon name="add-circle" size={24} color="#2196F3" />
          <Text style={styles.actionText}>Add Prescription</Text>
          <Icon name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Consultations')}
        >
          <Icon name="medical-services" size={24} color="#2196F3" />
          <Text style={styles.actionText}>Book Consultation</Text>
          <Icon name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Pharmacy')}
        >
          <Icon name="local-pharmacy" size={24} color="#2196F3" />
          <Text style={styles.actionText}>Find Pharmacy</Text>
          <Icon name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>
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
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 15,
    justifyContent: 'space-around',
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    width: '45%',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 10,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  alertCard: {
    backgroundColor: '#FFEBEE',
    margin: 15,
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
  },
  alertContent: {
    flex: 1,
    marginLeft: 15,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#F44336',
  },
  alertText: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  alertButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#F44336',
    borderRadius: 6,
  },
  alertButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  quickActions: {
    padding: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  actionButton: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 15,
  },
});
