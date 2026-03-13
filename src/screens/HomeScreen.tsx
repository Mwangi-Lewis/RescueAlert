// src/screens/HomeScreen.tsx
import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView,
  ScrollView, Animated, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Accelerometer, Gyroscope } from 'expo-sensors';
import { Colors } from '../theme/colors';
import { useAppContext } from '../context/AppContext';
import { detectCrash, SensorReading } from '../services/crashDetection';
import { watchLocation, LocationData } from '../services/locationService';
import LiveLocationMap from '../components/LiveLocationMap';
import type { RootStackParamList } from '../navigation/AppNavigator';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const MAP_WIDTH = SCREEN_WIDTH - 48;
const MAP_HEIGHT = 190;

// ─── Stat Card ───────────────────────────────────────────────────────────────
function StatCard({ icon, iconColor, bgColor, value, unit, label }: {
  icon: string; iconColor: string; bgColor: string;
  value: string; unit?: string; label: string;
}) {
  return (
    <View style={st.statCard}>
      <View style={[st.statIconWrap, { backgroundColor: bgColor }]}>
        <Ionicons name={icon as any} size={20} color={iconColor} />
      </View>
      <View style={st.statBottom}>
        <Text style={st.statValue} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
        {unit && <Text style={st.statUnit}>{unit}</Text>}
        <Text style={st.statLabel}>{label}</Text>
      </View>
    </View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const { userProfile, appStatus, setAppStatus, currentLocation, setCurrentLocation } = useAppContext();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const [speedDisplay, setSpeedDisplay] = useState('0');
  const [speedRaw, setSpeedRaw] = useState(0);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [lastUpdated, setLastUpdated] = useState('--');
  const [mapCoordinates, setMapCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);
  const [monitoringEnabled, setMonitoringEnabled] = useState(true);
  const [accelData, setAccelData] = useState({ x: 0, y: 0, z: 1 });
  const [gyroData, setGyroData] = useState({ x: 0, y: 0, z: 0 });
  const prevSpeedRef = useRef(0);
  const locationSubRef = useRef<any>(null);
  const heroAnim = useRef(new Animated.Value(0)).current;

  // Hero fade-in on mount
  useEffect(() => {
    Animated.timing(heroAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

  // Accelerometer
  useEffect(() => {
    Accelerometer.setUpdateInterval(500);
    const sub = Accelerometer.addListener(setAccelData);
    return () => sub.remove();
  }, []);

  // Gyroscope
  useEffect(() => {
    Gyroscope.setUpdateInterval(500);
    const sub = Gyroscope.addListener(setGyroData);
    return () => sub.remove();
  }, []);

  // GPS — accurate real-time speed for walking/running
  useEffect(() => {
    (async () => {
      const sub = await watchLocation((data: LocationData) => {
        setSpeedDisplay(data.speedKmh);
        setSpeedRaw(data.speed);
        setCurrentLocation(data.address);
        setGpsAccuracy(data.accuracy);
        setMapCoordinates({ latitude: data.latitude, longitude: data.longitude });
        const t = new Date();
        setLastUpdated(t.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      });
      locationSubRef.current = sub;
    })();
    return () => locationSubRef.current?.remove();
  }, []);

  // Crash detection
  useEffect(() => {
    if (!monitoringEnabled) return undefined;

    const interval = setInterval(() => {
      const reading: SensorReading = {
        ax: accelData.x * 9.81, ay: accelData.y * 9.81, az: accelData.z * 9.81,
        gx: gyroData.x, gy: gyroData.y, gz: gyroData.z,
        speed: speedRaw, prevSpeed: prevSpeedRef.current,
      };
      prevSpeedRef.current = speedRaw;
      const result = detectCrash(reading);
      if (result.isCrash && appStatus === 'monitoring') setAppStatus('crash_detected');
    }, 1000);
    return () => clearInterval(interval);
  }, [accelData, gyroData, speedRaw, appStatus, monitoringEnabled]);

  const handleSimulateCrash = useCallback(() => setAppStatus('crash_detected'), []);
  const handleToggleMonitoring = useCallback(() => {
    setMonitoringEnabled((enabled) => !enabled);
  }, []);

  // Accuracy label
  const accuracyLabel = gpsAccuracy === null ? 'Acquiring...'
    : gpsAccuracy < 5 ? 'High'
    : gpsAccuracy < 20 ? 'Medium'
    : 'Low';
  const accuracyColor = gpsAccuracy === null ? Colors.gray400
    : gpsAccuracy < 5 ? '#16A34A'
    : gpsAccuracy < 20 ? '#D97706'
    : Colors.danger;

  const firstName = userProfile?.fullName?.split(' ')[0] || 'there';

  return (
    <SafeAreaView style={st.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>

        {/* ── HERO ─────────────────────────────────────────────── */}
        <Animated.View style={[st.hero, { opacity: heroAnim }]}>
          {/* Top row: greeting + avatar */}
          <View style={st.heroTop}>
            <View>
              <Text style={st.greeting}>Hi, {firstName} 👋</Text>
              <Text style={st.heroSub}>You&apos;re fully protected</Text>
            </View>
            <TouchableOpacity
              style={st.avatar}
              onPress={() => navigation.navigate('Profile')}
              activeOpacity={0.85}
            >
              <Text style={st.avatarText}>
                {userProfile?.fullName?.slice(0, 2).toUpperCase() || 'RA'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Status badge */}
          <View style={st.statusBadge}>
            <View style={[st.statusDot, !monitoringEnabled && st.statusDotOff]} />
            <Text style={st.statusText}>
              {monitoringEnabled ? 'Monitoring active' : 'Monitoring paused'}
            </Text>
          </View>

          {/* Shield card inside hero */}
          <TouchableOpacity
            style={st.shieldCard}
            onPress={handleToggleMonitoring}
            activeOpacity={0.9}
          >
            <View style={st.shieldLeft}>
              <View style={[st.shieldIconWrap, !monitoringEnabled && st.shieldIconWrapOff]}>
                <Ionicons
                  name={monitoringEnabled ? 'shield-checkmark' : 'shield-outline'}
                  size={28}
                  color={monitoringEnabled ? Colors.primary : Colors.gray600}
                />
              </View>
              <View>
                <Text style={st.shieldTitle}>RescueAlert</Text>
                <Text style={st.shieldDesc}>
                  Crash detection {monitoringEnabled ? 'ON' : 'OFF'}
                </Text>
              </View>
            </View>
            <View style={[st.shieldToggle, monitoringEnabled ? st.shieldToggleOn : st.shieldToggleOff]}>
              <View
                style={[
                  st.shieldToggleKnob,
                  monitoringEnabled ? st.shieldToggleKnobOn : st.shieldToggleKnobOff,
                ]}
              />
            </View>
          </TouchableOpacity>
        </Animated.View>

        {/* ── LIVE LOCATION CARD ────────────────────────────────── */}
        <View style={st.card}>
          {/* Header */}
          <View style={st.cardHeader}>
            <View style={st.locationBadge}>
              <Ionicons name="location" size={18} color={Colors.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={st.cardTitle}>Live Location</Text>
              <Text style={st.cardSub}>Tracking in real-time</Text>
            </View>
            <View style={st.livePill}>
              <View style={st.liveDot} />
              <Text style={st.liveText}>Live</Text>
            </View>
          </View>

          {/* Map */}
          {mapCoordinates ? (
            <LiveLocationMap
              latitude={mapCoordinates.latitude}
              longitude={mapCoordinates.longitude}
              accuracy={gpsAccuracy}
              address={currentLocation}
              width={MAP_WIDTH}
              height={MAP_HEIGHT}
            />
          ) : (
            <View style={st.mapLoading}>
              <Ionicons name="location-outline" size={26} color={Colors.primary} />
              <Text style={st.mapLoadingTitle}>Finding your location</Text>
              <Text style={st.mapLoadingText}>The map will appear once GPS locks onto your position.</Text>
            </View>
          )}

          {/* Address row */}
          <View style={st.addressRow}>
            <View style={{ flex: 1 }}>
              <Text style={st.addressText} numberOfLines={1}>{currentLocation}</Text>
              <Text style={st.updatedText}>Last updated: {lastUpdated}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={st.accuracyLabel}>Accuracy</Text>
              <Text style={[st.accuracyVal, { color: accuracyColor }]}>{accuracyLabel}</Text>
            </View>
          </View>

          {/* Journey footer */}
          <View style={st.journeyRow}>
            <View style={st.journeyItem}>
              <Ionicons name="navigate-outline" size={13} color={Colors.gray400} />
              <Text style={st.journeyText}>Speed: {speedDisplay} km/h</Text>
            </View>
          </View>
        </View>

        {/* ── SPEED CARD ───────────────────────────────────────── */}
        <View style={st.statsRow}>
          <StatCard
            icon="navigate-outline" iconColor="#3B5BDB" bgColor="#EEF0FF"
            value={speedDisplay} unit="km/h" label="Current speed"
          />
        </View>

        {/* ── SIMULATE CRASH ────────────────────────────────────── */}
        <TouchableOpacity style={st.simulateBtn} onPress={handleSimulateCrash} activeOpacity={0.8}>
          <Ionicons name="warning-outline" size={18} color={Colors.white} />
          <Text style={st.simulateText}>🧪 Simulate Crash (Testing)</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F0F2F8' },

  // Hero
  hero: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 22, paddingTop: 20, paddingBottom: 42,
    gap: 14,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { fontSize: 22, fontWeight: '800', color: Colors.white },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)',
  },
  avatarText: { color: Colors.white, fontWeight: '800', fontSize: 15 },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 7,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 50,
    paddingHorizontal: 12, paddingVertical: 5,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#4ADE80' },
  statusDotOff: { backgroundColor: '#F59E0B' },
  statusText: { color: Colors.white, fontSize: 12, fontWeight: '600' },

  // Shield card
  shieldCard: {
    backgroundColor: Colors.white, borderRadius: 18,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12, shadowRadius: 10, elevation: 6,
  },
  shieldLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  shieldIconWrap: {
    width: 46, height: 46, borderRadius: 14,
    backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center',
  },
  shieldIconWrapOff: {
    backgroundColor: '#F3F4F6',
  },
  shieldTitle: { fontSize: 15, fontWeight: '800', color: Colors.text },
  shieldDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  shieldToggle: {
    width: 58,
    height: 32,
    borderRadius: 999,
    padding: 4,
    justifyContent: 'center',
  },
  shieldToggleOn: { backgroundColor: '#DCFCE7' },
  shieldToggleOff: { backgroundColor: '#E5E7EB' },
  shieldToggleKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.white,
  },
  shieldToggleKnobOn: {
    alignSelf: 'flex-end',
  },
  shieldToggleKnobOff: {
    alignSelf: 'flex-start',
  },

  // Stat cards
  statsRow: {
    marginHorizontal: 20, marginBottom: 16,
  },
  statCard: {
    backgroundColor: Colors.white, borderRadius: 16,
    paddingVertical: 16, paddingHorizontal: 18, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  statIconWrap: {
    width: 42, height: 42, borderRadius: 21,
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  statBottom: { alignItems: 'center' },
  statValue: { fontSize: 28, fontWeight: '900', color: Colors.text },
  statUnit: { fontSize: 12, color: Colors.gray600, marginTop: 2 },
  statLabel: { fontSize: 11, color: Colors.gray600, marginTop: 4 },

  // Card
  card: {
    backgroundColor: Colors.white, borderRadius: 20,
    marginHorizontal: 20, marginBottom: 14,
    overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 16, paddingBottom: 12,
  },
  locationBadge: {
    width: 38, height: 38, borderRadius: 11,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: Colors.text },
  cardSub: { fontSize: 12, color: Colors.textSecondary },
  livePill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: '#DCFCE7', borderRadius: 50,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#16A34A' },
  liveText: { fontSize: 11, fontWeight: '700', color: '#16A34A' },
  mapLoading: {
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#EEF3FF',
  },
  mapLoadingTitle: {
    marginTop: 8,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  mapLoadingText: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    color: Colors.textSecondary,
  },

  // Address
  addressRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    padding: 14, borderTopWidth: 1, borderTopColor: '#F0F2F8',
    gap: 8,
  },
  addressText: { fontSize: 14, fontWeight: '700', color: Colors.text },
  updatedText: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  accuracyLabel: { fontSize: 11, color: Colors.textSecondary },
  accuracyVal: { fontSize: 13, fontWeight: '800' },

  // Journey
  journeyRow: {
    flexDirection: 'row', gap: 16,
    paddingHorizontal: 14, paddingBottom: 14,
    borderTopWidth: 1, borderTopColor: '#F0F2F8',
    paddingTop: 10,
  },
  journeyItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  journeyText: { fontSize: 11, color: Colors.gray600 },

  // Simulate
  simulateBtn: {
    backgroundColor: '#DC2626', borderRadius: 14,
    marginHorizontal: 20, padding: 15,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginBottom: 8,
  },
  simulateText: { color: Colors.white, fontSize: 14, fontWeight: '700' },
});
