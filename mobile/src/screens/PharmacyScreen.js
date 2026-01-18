import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import api from '../config/api';
import Icon from 'react-native-vector-icons/MaterialIcons';

export default function PharmacyScreen() {
  const [pharmacies, setPharmacies] = useState([]);
  const [onlinePharmacies, setOnlinePharmacies] = useState([]);
  const [location, setLocation] = useState(null);

  React.useEffect(() => {
    loadPharmacies();
    getLocation();
  }, []);

  const getLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Location permission is required');
      return;
    }

    const loc = await Location.getCurrentPositionAsync({});
    setLocation({
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    });
  };

  const loadPharmacies = async () => {
    try {
      const [onlineRes, nearbyRes] = await Promise.all([
        api.get('/api/pharmacy/online'),
        location
          ? api.get('/api/pharmacy/nearby', {
              params: {
                latitude: location.latitude,
                longitude: location.longitude,
              },
            })
          : Promise.resolve({ data: { pharmacies: [] } }),
      ]);
      setOnlinePharmacies(onlineRes.data.pharmacies);
      setPharmacies(nearbyRes.data.pharmacies);
    } catch (error) {
      console.error('Error loading pharmacies:', error);
    }
  };

  const openPharmacy = async (pharmacyName, medicineName = '') => {
    try {
      const response = await api.get(
        `/api/pharmacy/online/${pharmacyName.toLowerCase()}/search`,
        {
          params: { medicine_name: medicineName },
        }
      );
      await Linking.openURL(response.data.search_url);
    } catch (error) {
      Alert.alert('Error', 'Failed to open pharmacy website');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Online Pharmacies</Text>
        {onlinePharmacies.map((pharmacy, index) => (
          <TouchableOpacity
            key={index}
            style={styles.pharmacyCard}
            onPress={() => openPharmacy(pharmacy.name)}
          >
            <Icon name="shopping-cart" size={24} color="#2196F3" />
            <View style={styles.pharmacyInfo}>
              <Text style={styles.pharmacyName}>{pharmacy.name}</Text>
              <Text style={styles.pharmacyUrl}>{pharmacy.url}</Text>
            </View>
            <Icon name="open-in-new" size={24} color="#999" />
          </TouchableOpacity>
        ))}
      </View>

      {location && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nearby Pharmacies</Text>
          <View style={styles.mapContainer}>
            <MapView
              style={styles.map}
              initialRegion={{
                latitude: location.latitude,
                longitude: location.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }}
            >
              <Marker
                coordinate={location}
                title="Your Location"
                pinColor="blue"
              />
              {pharmacies.map((pharmacy, index) => (
                <Marker
                  key={index}
                  coordinate={{
                    latitude: pharmacy.latitude,
                    longitude: pharmacy.longitude,
                  }}
                  title={pharmacy.name}
                />
              ))}
            </MapView>
          </View>
          {pharmacies.map((pharmacy, index) => (
            <TouchableOpacity key={index} style={styles.pharmacyCard}>
              <Icon name="local-pharmacy" size={24} color="#4CAF50" />
              <View style={styles.pharmacyInfo}>
                <Text style={styles.pharmacyName}>{pharmacy.name}</Text>
                <Text style={styles.pharmacyAddress}>{pharmacy.address}</Text>
                <Text style={styles.pharmacyDistance}>{pharmacy.distance}</Text>
              </View>
              <TouchableOpacity
                onPress={() => Linking.openURL(`tel:${pharmacy.phone}`)}
              >
                <Icon name="phone" size={24} color="#2196F3" />
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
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
  section: {
    padding: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  pharmacyCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  pharmacyInfo: {
    flex: 1,
    marginLeft: 15,
  },
  pharmacyName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  pharmacyUrl: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  pharmacyAddress: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  pharmacyDistance: {
    fontSize: 12,
    color: '#2196F3',
    marginTop: 2,
  },
  mapContainer: {
    height: 300,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 15,
  },
  map: {
    flex: 1,
  },
});
