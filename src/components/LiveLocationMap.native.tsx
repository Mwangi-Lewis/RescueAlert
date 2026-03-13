import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Circle, Marker, Region } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';

interface LiveLocationMapProps {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  address: string;
  width: number;
  height: number;
}

export default function LiveLocationMap({
  latitude,
  longitude,
  accuracy,
  address,
  width,
  height,
}: LiveLocationMapProps) {
  const mapRef = useRef<MapView | null>(null);

  const region: Region = {
    latitude,
    longitude,
    latitudeDelta: 0.0035,
    longitudeDelta: 0.0035,
  };

  useEffect(() => {
    mapRef.current?.animateToRegion({
      latitude,
      longitude,
      latitudeDelta: 0.0035,
      longitudeDelta: 0.0035,
    }, 350);
  }, [latitude, longitude]);

  return (
    <View style={[styles.wrap, { width, height }]}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={region}
        mapType="standard"
        showsCompass={false}
        showsBuildings
        showsTraffic={false}
        showsUserLocation
        loadingEnabled
      >
        <Circle
          center={{ latitude, longitude }}
          radius={Math.max(accuracy ?? 12, 8)}
          fillColor="rgba(43, 63, 222, 0.12)"
          strokeColor="rgba(43, 63, 222, 0.28)"
        />
        <Marker
          coordinate={{ latitude, longitude }}
          title="You are here"
          description={address}
        />
      </MapView>
      <View style={styles.overlay}>
        <Ionicons name="locate" size={14} color={Colors.primary} />
        <Text style={styles.overlayText}>Centered on your live GPS</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    backgroundColor: '#E9EEF8',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  overlayText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
  },
});
