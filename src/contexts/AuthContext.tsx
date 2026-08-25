'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithEmailAndPassword, signOut as fbSignOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { UserProfile, UserRole } from '@/types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isTestMode: boolean;
  setIsTestMode: (val: boolean) => void;
  signIn: (email: string, pass: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  isTestMode: false,
  setIsTestMode: () => {},
  signIn: async () => {},
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isTestMode, setIsTestModeState] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTestMode = localStorage.getItem('cordes-support-test-mode') === 'true';
      setIsTestModeState(savedTestMode);
    }
  }, []);

  const setIsTestMode = (val: boolean) => {
    setIsTestModeState(val);
    if (typeof window !== 'undefined') {
      localStorage.setItem('cordes-support-test-mode', String(val));
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const snap = await getDoc(userDocRef);
          if (snap.exists() && snap.data()?.active === true) {
            const data = snap.data();
            const prof: UserProfile = {
              uid: currentUser.uid,
              email: data.email || currentUser.email || '',
              name: data.name || 'Personal Médico',
              active: true,
              role: (data.role as UserRole) || 'doctor',
              createdAt: data.createdAt ? (typeof data.createdAt.toDate === 'function' ? data.createdAt.toDate().toISOString() : data.createdAt) : new Date().toISOString(),
            };
            setUser(currentUser);
            setProfile(prof);
          } else {
            await fbSignOut(auth);
            setUser(null);
            setProfile(null);
          }
        } catch (err) {
          console.error('Error verifying user active profile:', err);
          await fbSignOut(auth);
          setUser(null);
          setProfile(null);
        }
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const res = await signInWithEmailAndPassword(auth, email, pass);
      const userDocRef = doc(db, 'users', res.user.uid);
      const snap = await getDoc(userDocRef);
      
      if (!snap.exists() || snap.data()?.active !== true) {
        await fbSignOut(auth);
        setUser(null);
        setProfile(null);
        throw new Error('Tu cuenta no está autorizada para acceder al sistema.');
      }
      
      const data = snap.data();
      const prof: UserProfile = {
        uid: res.user.uid,
        email: data.email || res.user.email || '',
        name: data.name || 'Personal Médico',
        active: true,
        role: (data.role as UserRole) || 'doctor',
        createdAt: data.createdAt ? (typeof data.createdAt.toDate === 'function' ? data.createdAt.toDate().toISOString() : data.createdAt) : new Date().toISOString(),
      };
      setUser(res.user);
      setProfile(prof);
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    await fbSignOut(auth);
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, isTestMode, setIsTestMode, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};
