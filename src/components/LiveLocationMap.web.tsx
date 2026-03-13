import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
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
  return (
    <View style={[styles.wrap, { width, height }]}>
      <View style={styles.pin}>
        <Ionicons name="location" size={24} color={Colors.white} />
      </View>
      <Text style={styles.title}>Live map preview is available on iOS and Android.</Text>
      <Text style={styles.subtitle}>{address}</Text>
      <Text style={styles.meta}>
        Lat {latitude.toFixed(5)} • Lon {longitude.toFixed(5)}
      </Text>
      <Text style={styles.meta}>
        Accuracy {accuracy !== null ? `±${Math.round(accuracy)}m` : 'Acquiring...'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#EEF3FF',
  },
  pin: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    color: Colors.text,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    color: Colors.textSecondary,
  },
  meta: {
    marginTop: 6,
    fontSize: 12,
    color: Colors.gray600,
  },
});
