// src/context/AppContext.tsx
import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface UserProfile {
  fullName: string;
  phone: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  bloodType: string;
}

export type AppStatus = 'onboarding' | 'monitoring' | 'crash_detected' | 'alert_sent';

interface AppContextType {
  userProfile: UserProfile | null;
  setUserProfile: (p: UserProfile | null) => void;
  appStatus: AppStatus;
  setAppStatus: (s: AppStatus) => void;
  speed: number;
  setSpeed: (s: number) => void;
  gpsSignal: 'Strong' | 'Weak' | 'None';
  setGpsSignal: (g: 'Strong' | 'Weak' | 'None') => void;
  currentLocation: string;
  setCurrentLocation: (l: string) => void;
  journeyStartTime: string;
  setJourneyStartTime: (t: string) => void;
  resetSession: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [appStatus, setAppStatus] = useState<AppStatus>('onboarding');
  const [speed, setSpeed] = useState(0);
  const [gpsSignal, setGpsSignal] = useState<'Strong' | 'Weak' | 'None'>('Strong');
  const [currentLocation, setCurrentLocation] = useState('Waiyaki Way, Nairobi');
  const [journeyStartTime, setJourneyStartTime] = useState('');

  const resetSession = () => {
    setUserProfile(null);
    setAppStatus('onboarding');
    setSpeed(0);
    setGpsSignal('Strong');
    setCurrentLocation('Waiyaki Way, Nairobi');
    setJourneyStartTime('');
  };

  return (
    <AppContext.Provider
      value={{
        userProfile, setUserProfile,
        appStatus, setAppStatus,
        speed, setSpeed,
        gpsSignal, setGpsSignal,
        currentLocation, setCurrentLocation,
        journeyStartTime, setJourneyStartTime,
        resetSession,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
};
