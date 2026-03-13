// src/screens/OnboardingScreen.tsx
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { useAppContext, UserProfile } from '../context/AppContext';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function OnboardingScreen() {
  const { setUserProfile, setAppStatus, setJourneyStartTime } = useAppContext();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [bloodType, setBloodType] = useState('O+');

  const handleStart = () => {
    if (!fullName.trim() || !phone.trim()) {
      Alert.alert('Missing Info', 'Please enter your name and phone number.');
      return;
    }
    const profile: UserProfile = {
      fullName: fullName.trim(),
      phone: '+254' + phone.trim(),
      emergencyContactName: emergencyContactName.trim() || 'Not set',
      emergencyContactPhone: emergencyContactPhone.trim() ? '+254' + emergencyContactPhone.trim() : '',
      bloodType,
    };
    setUserProfile(profile);
    setJourneyStartTime(
      new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })
    );
    setAppStatus('monitoring');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          {/* Logo */}
          <View style={styles.logoWrap}>
            <View style={styles.logoCircle}>
              <Ionicons name="shield-checkmark" size={36} color={Colors.white} />
            </View>
            <Text style={styles.appName}>RescueAlert</Text>
            <Text style={styles.tagline}>Your silent road guardian</Text>
          </View>

          {/* Illustration */}
          <View style={styles.illustrationWrap}>
            <View style={styles.illustrationOuter}>
              <View style={styles.illustrationInner}>
                <Ionicons name="phone-portrait-outline" size={64} color={Colors.primary} />
                <View style={styles.shieldBadge}>
                  <Ionicons name="checkmark" size={14} color={Colors.white} />
                </View>
              </View>
            </View>
            {/* Dots */}
            <View style={styles.dots}>
              {[0, 1, 2].map((i) => (
                <View key={i} style={[styles.dot, i === 0 && styles.dotActive]} />
              ))}
            </View>
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Your Details</Text>
            <Text style={styles.cardSubtitle}>We only use this to protect you</Text>

            <Text style={styles.label}>Full Name</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="person-outline" size={20} color={Colors.gray400} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="e.g. John Doe"
                placeholderTextColor={Colors.gray400}
                value={fullName}
                onChangeText={setFullName}
              />
            </View>

            <Text style={styles.label}>Your Phone Number</Text>
            <View style={styles.inputWrap}>
              <Text style={styles.flagCode}>🇰🇪 +254</Text>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="712 345 678"
                placeholderTextColor={Colors.gray400}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
            </View>

            <Text style={styles.label}>Emergency Contact Name</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="person-outline" size={20} color={Colors.gray400} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="e.g. Mary"
                placeholderTextColor={Colors.gray400}
                value={emergencyContactName}
                onChangeText={setEmergencyContactName}
              />
            </View>

            <Text style={styles.label}>Emergency Contact Number</Text>
            <View style={styles.inputWrap}>
              <Text style={styles.flagCode}>🇰🇪 +254</Text>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="712 345 678"
                placeholderTextColor={Colors.gray400}
                keyboardType="phone-pad"
                value={emergencyContactPhone}
                onChangeText={setEmergencyContactPhone}
              />
            </View>

            {/* Alert info */}
            <View style={styles.alertBox}>
              <Ionicons name="information-circle-outline" size={18} color="#B45309" />
              <Text style={styles.alertText}>
                If a crash is detected and you do not respond, RescueAlert prioritizes contacting for help with your GPS location.
              </Text>
            </View>
          </View>

          {/* Blood Type */}
          <View style={styles.bloodSection}>
            <Text style={styles.label}>Blood Type (Optional)</Text>
            <View style={styles.bloodGrid}>
              {BLOOD_TYPES.map((bt) => (
                <TouchableOpacity
                  key={bt}
                  style={[styles.bloodButton, bloodType === bt && styles.bloodButtonActive]}
                  onPress={() => setBloodType(bt)}
                >
                  <Text style={[styles.bloodText, bloodType === bt && styles.bloodTextActive]}>
                    {bt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* CTA */}
          <TouchableOpacity style={styles.ctaButton} onPress={handleStart} activeOpacity={0.85}>
            <Text style={styles.ctaText}>Start Protecting Me →</Text>
          </TouchableOpacity>
          <Text style={styles.privacyNote}>🔒 Your data stays on your device only</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { padding: 24, paddingBottom: 40 },
  logoWrap: { alignItems: 'center', marginBottom: 24 },
  logoCircle: {
    width: 70, height: 70, borderRadius: 18,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
    marginBottom: 12, shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 12,
    elevation: 10,
  },
  appName: { fontSize: 28, fontWeight: '800', color: Colors.black, letterSpacing: -0.5 },
  tagline: { fontSize: 14, color: Colors.gray600, marginTop: 4 },
  illustrationWrap: { alignItems: 'center', marginBottom: 28 },
  illustrationOuter: {
    width: 140, height: 140, borderRadius: 70,
    backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center',
  },
  illustrationInner: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: Colors.primary + '30',
  },
  shieldBadge: {
    position: 'absolute', bottom: 8, right: 8,
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  dots: { flexDirection: 'row', marginTop: 16, gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.gray200 },
  dotActive: { backgroundColor: Colors.primary, width: 20 },
  card: {
    backgroundColor: Colors.white, borderRadius: 20, padding: 22,
    marginBottom: 20, shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  cardSubtitle: { fontSize: 13, color: Colors.textSecondary, marginBottom: 20 },
  label: { fontSize: 13, fontWeight: '600', color: Colors.gray600, marginBottom: 8, marginTop: 4 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: Colors.gray200, borderRadius: 14,
    paddingHorizontal: 14, paddingVertical: 14, marginBottom: 16,
    backgroundColor: Colors.white,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15, color: Colors.text },
  flagCode: { fontSize: 15, color: Colors.text, marginRight: 10, fontWeight: '600' },
  alertBox: {
    flexDirection: 'row', backgroundColor: '#FEF3C7', borderRadius: 12,
    padding: 14, gap: 10, marginTop: 4,
  },
  alertText: { flex: 1, fontSize: 13, color: '#92400E', lineHeight: 18 },
  bloodSection: { marginBottom: 24 },
  bloodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  bloodButton: {
    paddingHorizontal: 18, paddingVertical: 10, borderRadius: 50,
    borderWidth: 1.5, borderColor: Colors.gray200, backgroundColor: Colors.white,
  },
  bloodButtonActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  bloodText: { fontSize: 14, fontWeight: '600', color: Colors.gray800 },
  bloodTextActive: { color: Colors.white },
  ctaButton: {
    backgroundColor: Colors.primary, borderRadius: 16,
    paddingVertical: 18, alignItems: 'center',
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 16, elevation: 10,
  },
  ctaText: { color: Colors.white, fontSize: 17, fontWeight: '700' },
  privacyNote: { textAlign: 'center', fontSize: 12, color: Colors.gray400, marginTop: 14 },
});
