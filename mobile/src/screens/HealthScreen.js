import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import api from '../config/api';
import Icon from 'react-native-vector-icons/MaterialIcons';

const screenWidth = Dimensions.get('window').width;

export default function HealthScreen() {
  const [healthData, setHealthData] = useState([]);
  const [latestData, setLatestData] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [dataRes, latestRes, alertsRes] = await Promise.all([
        api.get('/api/health/?days=7'),
        api.get('/api/health/latest'),
        api.get('/api/health/alerts'),
      ]);
      setHealthData(dataRes.data);
      setLatestData(latestRes.data);
      setAlerts(alertsRes.data);
    } catch (error) {
      console.error('Error loading health data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const prepareChartData = (field) => {
    const data = healthData
      .filter((d) => d[field] !== null && d[field] !== undefined)
      .slice(-7)
      .map((d) => d[field]);
    return data.length > 0 ? data : [0];
  };

  const chartConfig = {
    backgroundColor: '#fff',
    backgroundGradientFrom: '#fff',
    backgroundGradientTo: '#fff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {latestData && (
        <View style={styles.latestContainer}>
          <Text style={styles.sectionTitle}>Latest Readings</Text>
          <View style={styles.metricsGrid}>
            {latestData.heartRate && (
              <View style={styles.metricCard}>
                <Icon name="favorite" size={24} color="#F44336" />
                <Text style={styles.metricValue}>{latestData.heartRate}</Text>
                <Text style={styles.metricLabel}>Heart Rate (bpm)</Text>
              </View>
            )}
            {latestData.bloodPressure && (
              <View style={styles.metricCard}>
                <Icon name="monitor-heart" size={24} color="#E91E63" />
                <Text style={styles.metricValue}>
                  {latestData.bloodPressure.systolic}/{latestData.bloodPressure.diastolic}
                </Text>
                <Text style={styles.metricLabel}>Blood Pressure</Text>
              </View>
            )}
            {latestData.oxygenLevel && (
              <View style={styles.metricCard}>
                <Icon name="air" size={24} color="#00BCD4" />
                <Text style={styles.metricValue}>{latestData.oxygenLevel}%</Text>
                <Text style={styles.metricLabel}>Oxygen Level</Text>
              </View>
            )}
            {latestData.temperature && (
              <View style={styles.metricCard}>
                <Icon name="device-thermostat" size={24} color="#FF9800" />
                <Text style={styles.metricValue}>{latestData.temperature}°F</Text>
                <Text style={styles.metricLabel}>Temperature</Text>
              </View>
            )}
          </View>
        </View>
      )}

      {alerts.length > 0 && (
        <View style={styles.alertsContainer}>
          <Text style={styles.sectionTitle}>Health Alerts</Text>
          {alerts.map((alert, index) => (
            <View
              key={index}
              style={[
                styles.alertCard,
                alert.severity === 'critical' && styles.alertCardCritical,
              ]}
            >
              <Icon
                name="warning"
                size={24}
                color={alert.severity === 'critical' ? '#F44336' : '#FF9800'}
              />
              <View style={styles.alertContent}>
                <Text style={styles.alertType}>{alert.type.replace('_', ' ').toUpperCase()}</Text>
                <Text style={styles.alertMessage}>{alert.message}</Text>
                <Text style={styles.alertTime}>
                  {new Date(alert.timestamp).toLocaleString()}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {healthData.length > 0 && (
        <View style={styles.chartsContainer}>
          <Text style={styles.sectionTitle}>7-Day Trends</Text>
          {prepareChartData('heartRate').length > 1 && (
            <View style={styles.chartCard}>
              <Text style={styles.chartTitle}>Heart Rate</Text>
              <LineChart
                data={{
                  labels: ['', '', '', '', '', '', ''],
                  datasets: [
                    {
                      data: prepareChartData('heartRate'),
                    },
                  ],
                }}
                width={screenWidth - 40}
                height={200}
                chartConfig={chartConfig}
                bezier
                style={styles.chart}
              />
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  latestContainer: {
    padding: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    width: '48%',
    alignItems: 'center',
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 10,
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  alertsContainer: {
    padding: 15,
  },
  alertCard: {
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  alertCardCritical: {
    backgroundColor: '#FFEBEE',
    borderLeftColor: '#F44336',
  },
  alertContent: {
    flex: 1,
    marginLeft: 15,
  },
  alertType: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#F44336',
    marginBottom: 5,
  },
  alertMessage: {
    fontSize: 14,
    color: '#333',
    marginBottom: 5,
  },
  alertTime: {
    fontSize: 12,
    color: '#666',
  },
  chartsContainer: {
    padding: 15,
  },
  chartCard: {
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
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
});
