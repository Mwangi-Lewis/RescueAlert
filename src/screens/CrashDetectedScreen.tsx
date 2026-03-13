// src/screens/CrashDetectedScreen.tsx
import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView,
  Animated, Vibration, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import { Colors } from '../theme/colors';
import { useAppContext } from '../context/AppContext';

const COUNTDOWN_SECONDS = 15;
const RING_R = 88;
const RING_STROKE = 12;
const RING_CIRCUM = 2 * Math.PI * RING_R;
const { width: SW } = Dimensions.get('window');

export default function CrashDetectedScreen() {
  const { setAppStatus, userProfile, currentLocation } = useAppContext();
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const alertSentRef = useRef(false);

  // Animations
  const iconScale = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(60)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const btnPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.spring(iconScale, { toValue: 1, tension: 70, friction: 7, useNativeDriver: true }),
      Animated.timing(cardSlide, { toValue: 0, duration: 450, useNativeDriver: true }),
      Animated.timing(cardOpacity, { toValue: 1, duration: 450, useNativeDriver: true }),
    ]).start();

    // Button pulse loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(btnPulse, { toValue: 1.03, duration: 700, useNativeDriver: true }),
        Animated.timing(btnPulse, { toValue: 1.0, duration: 700, useNativeDriver: true }),
      ])
    ).start();

    // Vibration SOS pattern
    Vibration.vibrate([400, 200, 400, 200, 800, 600], true);

    return () => Vibration.cancel();
  }, []);

  // Countdown
  useEffect(() => {
    if (countdown <= 0 && !alertSentRef.current) {
      alertSentRef.current = true;
      Vibration.cancel();
      setAppStatus('alert_sent');
      return;
    }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleCancel = useCallback(() => {
    Vibration.cancel();
    setAppStatus('monitoring');
  }, []);

  const handleSendNow = useCallback(() => {
    Vibration.cancel();
    alertSentRef.current = true;
    setAppStatus('alert_sent');
  }, []);

  // SVG ring progress
  const progress = countdown / COUNTDOWN_SECONDS;
  const dashOffset = RING_CIRCUM * (1 - progress);

  // Countdown color: green → amber → red
  const countColor = countdown > 10 ? '#E53E3E' : countdown > 5 ? '#E53E3E' : '#C53030';

  const ecName = userProfile?.emergencyContactName?.split(' ')[0] ?? 'Contact';

  return (
    <SafeAreaView style={st.safe}>

      {/* ── TOP BAR ────────────────────────────────────── */}
      <View style={st.topBar}>
        <View>
          <Text style={st.topLabel}>Emergency Alert</Text>
          <Text style={st.topTitle}>RescueAlert</Text>
        </View>
        <View style={st.warningBadge}>
          <Ionicons name="warning" size={22} color="#C53030" />
        </View>
      </View>

      {/* ── MAIN CARD ─────────────────────────────────── */}
      <Animated.View style={[
        st.card,
        { transform: [{ translateY: cardSlide }], opacity: cardOpacity },
      ]}>

        {/* Red warning icon */}
        <Animated.View style={[st.iconWrap, { transform: [{ scale: iconScale }] }]}>
          <View style={st.iconOuter}>
            <View style={st.iconInner}>
              <Ionicons name="warning" size={40} color={Colors.white} />
            </View>
          </View>
        </Animated.View>

        {/* Title */}
        <Text style={st.title}>CRASH DETECTED</Text>
        <Text style={st.subtitle}>Emergency alert will be sent in...</Text>

        {/* SVG Countdown Ring */}
        <View style={st.ringWrap}>
          <Svg width={210} height={210}>
            {/* Track */}
            <Circle
              cx={105} cy={105} r={RING_R}
              stroke="#FECACA" strokeWidth={RING_STROKE} fill="none"
            />
            {/* Progress */}
            <Circle
              cx={105} cy={105} r={RING_R}
              stroke="#E53E3E" strokeWidth={RING_STROKE} fill="none"
              strokeDasharray={RING_CIRCUM}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              rotation={-90}
              origin="105,105"
            />
          </Svg>
          <View style={st.ringCenter}>
            <Text style={[st.countNum, { color: countColor }]}>{countdown}</Text>
            <Text style={st.countLabel}>seconds</Text>
          </View>
        </View>

        {/* Alerting chips */}
        <View style={st.alertingRow}>
          <Text style={st.alertingTitle}>Alerting:</Text>
          <View style={st.chips}>
            <View style={st.chip}><Text style={st.chipText}>🚑 Ambulance</Text></View>
            <View style={st.chip}><Text style={st.chipText}>👮 Police</Text></View>
            <View style={st.chip}><Text style={st.chipText}>👤 {ecName}</Text></View>
          </View>
        </View>

        {/* Location */}
        <View style={st.locationRow}>
          <Ionicons name="location-outline" size={14} color="#9B2C2C" />
          <Text style={st.locationText} numberOfLines={1}>{currentLocation} — GPS</Text>
        </View>

        {/* Green cancel button */}
        <Animated.View style={{ transform: [{ scale: btnPulse }], width: '100%' }}>
          <TouchableOpacity style={st.cancelBtn} onPress={handleCancel} activeOpacity={0.85}>
            <View style={st.cancelCheck}>
              <Ionicons name="checkmark-circle" size={26} color={Colors.white} />
            </View>
            <Text style={st.cancelText}>I'M SAFE — CANCEL ALERT</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Send now link */}
        <TouchableOpacity onPress={handleSendNow} style={st.sendNowWrap}>
          <Ionicons name="send-outline" size={13} color="#9B2C2C" />
          <Text style={st.sendNow}>Send Alert Now — Don't Wait</Text>
        </TouchableOpacity>

      </Animated.View>

      {/* ── STAY STILL FOOTER ─────────────────────────── */}
      <View style={st.footer}>
        <Ionicons name="heart" size={16} color="#C53030" />
        <Text style={st.footerText}>Stay still if you can. Help is coming.</Text>
      </View>

    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FEE2E2', // light pink/red background
    paddingHorizontal: 20,
  },

  // Top bar
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 16, paddingBottom: 18,
  },
  topLabel: { fontSize: 12, color: '#9B2C2C', fontWeight: '600', marginBottom: 2 },
  topTitle: { fontSize: 20, fontWeight: '900', color: '#7F1D1D' },
  warningBadge: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: '#FEE2E2',
    borderWidth: 2, borderColor: '#FCA5A5',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#E53E3E', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25, shadowRadius: 6, elevation: 4,
  },

  // White card
  card: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
    alignItems: 'center',
    shadowColor: '#C53030',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 12,
    marginBottom: 16,
  },

  // Icon
  iconWrap: { marginBottom: 20 },
  iconOuter: {
    width: 104, height: 104, borderRadius: 52,
    backgroundColor: '#FEE2E2',
    alignItems: 'center', justifyContent: 'center',
  },
  iconInner: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#E53E3E',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#E53E3E', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45, shadowRadius: 12, elevation: 8,
  },

  // Text
  title: {
    fontSize: 28, fontWeight: '900', color: '#7F1D1D',
    letterSpacing: 1, textAlign: 'center', marginBottom: 6,
  },
  subtitle: { fontSize: 14, color: '#B91C1C', textAlign: 'center', marginBottom: 4 },

  // Ring
  ringWrap: {
    width: 210, height: 210,
    alignItems: 'center', justifyContent: 'center',
    marginVertical: 4,
  },
  ringCenter: {
    position: 'absolute', alignItems: 'center', justifyContent: 'center',
  },
  countNum: { fontSize: 64, fontWeight: '900', lineHeight: 68 },
  countLabel: { fontSize: 15, color: '#9B2C2C', fontWeight: '600' },

  // Alerting
  alertingRow: { width: '100%', marginTop: 4, marginBottom: 10 },
  alertingTitle: { fontSize: 12, color: '#9B2C2C', fontWeight: '700', marginBottom: 6, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  chip: {
    backgroundColor: '#FEE2E2', borderRadius: 50,
    paddingHorizontal: 14, paddingVertical: 7,
    borderWidth: 1, borderColor: '#FCA5A5',
  },
  chipText: { fontSize: 12, fontWeight: '600', color: '#7F1D1D' },

  // Location
  locationRow: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    marginBottom: 20,
  },
  locationText: { fontSize: 12, color: '#9B2C2C', flex: 1 },

  // Green cancel button
  cancelBtn: {
    backgroundColor: '#16A34A',
    borderRadius: 18, paddingVertical: 17,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, width: '100%',
    shadowColor: '#16A34A', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, shadowRadius: 12, elevation: 8,
  },
  cancelCheck: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
  },
  cancelText: {
    color: Colors.white, fontSize: 16, fontWeight: '900', letterSpacing: 0.5,
  },

  // Send now
  sendNowWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14,
  },
  sendNow: {
    fontSize: 13, color: '#9B2C2C',
    textDecorationLine: 'underline', fontWeight: '600',
  },

  // Footer
  footer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingBottom: 12,
  },
  footerText: { fontSize: 13, color: '#C53030', fontWeight: '600' },
});
