// src/screens/AlertSentScreen.tsx
import React, { useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView,
  Animated, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { useAppContext } from '../context/AppContext';

export default function AlertSentScreen() {
  const { setAppStatus, userProfile, currentLocation } = useAppContext();

  // Animations
  const ringScale = useRef(new Animated.Value(0)).current;
  const ringOpacity = useRef(new Animated.Value(0)).current;
  const checkScale = useRef(new Animated.Value(0)).current;
  const contentSlide = useRef(new Animated.Value(40)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const heartBeat = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // 1. Ring expands in
    Animated.sequence([
      Animated.parallel([
        Animated.spring(ringScale, { toValue: 1, tension: 60, friction: 6, useNativeDriver: true }),
        Animated.timing(ringOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]),
      // 2. Checkmark pops in after ring
      Animated.spring(checkScale, { toValue: 1, tension: 80, friction: 6, useNativeDriver: true }),
      // 3. Content slides up
      Animated.parallel([
        Animated.timing(contentSlide, { toValue: 0, duration: 400, useNativeDriver: true }),
        Animated.timing(contentOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
    ]).start();

    // Heartbeat on the help card
    Animated.loop(
      Animated.sequence([
        Animated.timing(heartBeat, { toValue: 1.3, duration: 500, useNativeDriver: true }),
        Animated.timing(heartBeat, { toValue: 1.0, duration: 500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const handleDismiss = () => setAppStatus('monitoring');

  const ecFirst = userProfile?.emergencyContactName?.split(' ')[0] ?? 'Emergency';
  const ecLast = userProfile?.emergencyContactName?.split(' ')[1] ?? 'Contact';

  return (
    <SafeAreaView style={st.safe}>
      <ScrollView
        contentContainerStyle={st.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ── SUCCESS ICON ──────────────────────────────── */}
        <View style={st.iconSection}>
          {/* Ripple ring behind checkmark */}
          <Animated.View style={[
            st.ripple,
            { transform: [{ scale: ringScale }], opacity: ringOpacity },
          ]} />
          {/* Green circle with checkmark */}
          <Animated.View style={[st.checkCircle, { transform: [{ scale: checkScale }] }]}>
            <Ionicons name="checkmark" size={52} color={Colors.white} />
          </Animated.View>
        </View>

        {/* ── TITLE ─────────────────────────────────────── */}
        <Animated.View style={{
          transform: [{ translateY: contentSlide }],
          opacity: contentOpacity,
          alignItems: 'center',
        }}>
          <Text style={st.title}>Alert Sent!</Text>
          <Text style={st.subtitle}>
            Emergency services and your contact have{'\n'}been notified.
          </Text>
        </Animated.View>

        {/* ── INFO CARD ─────────────────────────────────── */}
        <Animated.View style={[
          st.card,
          { transform: [{ translateY: contentSlide }], opacity: contentOpacity },
        ]}>

          {/* Row 1: Location */}
          <View style={st.infoRow}>
            <View style={[st.rowIconWrap, { backgroundColor: '#EEF0FF' }]}>
              <Ionicons name="location" size={20} color={Colors.primary} />
            </View>
            <View style={st.rowContent}>
              <Text style={st.rowTitle}>Your Location Shared</Text>
              <Text style={st.rowSub}>{currentLocation}</Text>
            </View>
          </View>

          <View style={st.divider} />

          {/* Row 2: Alerting */}
          <View style={st.infoRow}>
            <View style={[st.rowIconWrap, { backgroundColor: '#EEF0FF' }]}>
              <Ionicons name="people" size={20} color={Colors.primary} />
            </View>
            <View style={st.rowContent}>
              <Text style={st.rowTitle}>Alerting</Text>
              <View style={st.servicesRow}>
                <Text style={st.serviceTag}>🚑 Ambulance</Text>
                <Text style={st.dot}>·</Text>
                <Text style={st.serviceTag}>👮 Police</Text>
              </View>
              <Text style={st.serviceTag}>👤 {ecFirst} {ecLast.charAt(0)}.</Text>
            </View>
          </View>

          <View style={st.divider} />

          {/* Row 3: Blood type */}
          {userProfile?.bloodType && (
            <>
              <View style={st.infoRow}>
                <View style={[st.rowIconWrap, { backgroundColor: '#FEE2E2' }]}>
                  <Ionicons name="water" size={20} color="#E53E3E" />
                </View>
                <View style={st.rowContent}>
                  <Text style={st.rowTitle}>Blood Type Shared</Text>
                  <Text style={st.rowSub}>{userProfile.bloodType}</Text>
                </View>
              </View>
              <View style={st.divider} />
            </>
          )}

          {/* Row 4: ETA placeholder */}
          <View style={st.infoRow}>
            <View style={[st.rowIconWrap, { backgroundColor: '#DCFCE7' }]}>
              <Ionicons name="time" size={20} color="#16A34A" />
            </View>
            <View style={st.rowContent}>
              <Text style={st.rowTitle}>Estimated Response</Text>
              <Text style={[st.rowSub, { color: '#16A34A', fontWeight: '700' }]}>~8–12 minutes</Text>
            </View>
          </View>

        </Animated.View>

        {/* ── HELP BANNER ───────────────────────────────── */}
        <Animated.View style={[
          st.helpBanner,
          { transform: [{ translateY: contentSlide }], opacity: contentOpacity },
        ]}>
          <Animated.View style={{ transform: [{ scale: heartBeat }] }}>
            <Ionicons name="heart" size={18} color="#C53030" />
          </Animated.View>
          <Text style={st.helpText}>Stay still if you can. Help is coming.</Text>
        </Animated.View>

        {/* ── WHAT TO DO TIPS ───────────────────────────── */}
        <Animated.View style={[
          st.tipsCard,
          { transform: [{ translateY: contentSlide }], opacity: contentOpacity },
        ]}>
          <Text style={st.tipsTitle}>What to do now:</Text>
          {[
            { icon: 'body-outline', text: 'Don\'t move if you feel pain' },
            { icon: 'call-outline', text: 'Answer any incoming calls from responders' },
            { icon: 'flashlight-outline', text: 'Turn on your phone flashlight to signal location' },
          ].map((tip, i) => (
            <View key={i} style={st.tipRow}>
              <View style={st.tipIcon}>
                <Ionicons name={tip.icon as any} size={16} color={Colors.primary} />
              </View>
              <Text style={st.tipText}>{tip.text}</Text>
            </View>
          ))}
        </Animated.View>

        {/* ── DISMISS BUTTON ────────────────────────────── */}
        <Animated.View style={[
          { transform: [{ translateY: contentSlide }], opacity: contentOpacity, width: '100%' },
        ]}>
          <TouchableOpacity style={st.dismissBtn} onPress={handleDismiss} activeOpacity={0.85}>
            <Ionicons name="home-outline" size={20} color={Colors.white} />
            <Text style={st.dismissText}>I Am Safe — Return to Home</Text>
          </TouchableOpacity>
        </Animated.View>

      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F0F2F8' },
  scroll: {
    alignItems: 'center', padding: 24, paddingTop: 40, paddingBottom: 48,
  },

  // Success icon
  iconSection: {
    width: 140, height: 140, alignItems: 'center', justifyContent: 'center',
    marginBottom: 24,
  },
  ripple: {
    position: 'absolute', width: 140, height: 140, borderRadius: 70,
    backgroundColor: 'rgba(34,197,94,0.18)',
  },
  checkCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#22C55E',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#22C55E', shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45, shadowRadius: 20, elevation: 14,
  },

  // Title
  title: {
    fontSize: 32, fontWeight: '900', color: Colors.text,
    marginBottom: 10, textAlign: 'center',
  },
  subtitle: {
    fontSize: 15, color: Colors.textSecondary,
    textAlign: 'center', lineHeight: 22, marginBottom: 24,
  },

  // Info card
  card: {
    backgroundColor: Colors.white, borderRadius: 22,
    width: '100%', padding: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07, shadowRadius: 12, elevation: 4,
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    gap: 14, padding: 16,
  },
  rowIconWrap: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  rowContent: { flex: 1 },
  rowTitle: { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  rowSub: { fontSize: 13, color: Colors.textSecondary },
  servicesRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  serviceTag: { fontSize: 13, color: Colors.textSecondary },
  dot: { fontSize: 13, color: Colors.gray400 },
  divider: { height: 1, backgroundColor: '#F0F2F8', marginHorizontal: 16 },

  // Help banner
  helpBanner: {
    backgroundColor: '#FEE2E2', borderRadius: 14,
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 16, width: '100%', marginBottom: 14,
    borderWidth: 1, borderColor: '#FCA5A5',
  },
  helpText: { fontSize: 15, color: '#C53030', fontWeight: '700', flex: 1 },

  // Tips card
  tipsCard: {
    backgroundColor: Colors.white, borderRadius: 18,
    width: '100%', padding: 18, marginBottom: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  tipsTitle: { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 14 },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  tipIcon: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  tipText: { fontSize: 13, color: Colors.textSecondary, flex: 1, lineHeight: 18 },

  // Dismiss button
  dismissBtn: {
    backgroundColor: Colors.primary, borderRadius: 18,
    paddingVertical: 18, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 10,
    width: '100%',
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 14, elevation: 10,
  },
  dismissText: { color: Colors.white, fontSize: 16, fontWeight: '800' },
});
