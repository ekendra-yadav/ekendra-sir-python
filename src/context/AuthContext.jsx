import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [syncError, setSyncError] = useState('');

  const loadOrCreateProfile = useCallback(async (authUser) => {
    if (!supabase || !authUser) {
      setProfile(null);
      return null;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, role, completed_lessons, created_at, last_seen_at')
      .eq('id', authUser.id)
      .maybeSingle();

    if (error) {
      console.error('Failed to load profile:', error);
      setSyncError('Could not load your account profile. Make sure the Supabase SQL schema has been run.');
      return null;
    }

    let activeProfile = data;

    if (!activeProfile) {
      const fallbackName =
        (authUser.user_metadata?.full_name || '').trim() ||
        (authUser.email || 'Student').split('@')[0];

      const { data: inserted, error: insertError } = await supabase
        .from('profiles')
        .insert({
          id: authUser.id,
          full_name: fallbackName,
          email: authUser.email,
          role: 'student',
          completed_lessons: [],
        })
        .select('id, full_name, email, role, completed_lessons, created_at, last_seen_at')
        .single();

      if (insertError) {
        console.error('Failed to create fallback profile:', insertError);
        setSyncError('Your profile row could not be created. Please run supabase/schema.sql in Supabase.');
        return null;
      }
      activeProfile = inserted;
    }

    setSyncError('');
    setProfile({
      ...activeProfile,
      completed_lessons: Array.isArray(activeProfile.completed_lessons) ? activeProfile.completed_lessons : [],
    });

    // Update last_seen_at in the background
    supabase
      .from('profiles')
      .update({ last_seen_at: new Date().toISOString() })
      .eq('id', authUser.id)
      .then(({ error: touchError }) => {
        if (touchError) console.warn('Could not update last_seen_at:', touchError.message);
      });

    return activeProfile;
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }

    let active = true;

    supabase.auth.getSession().then(async ({ data, error }) => {
      if (!active) return;
      if (error) console.error('Error getting session:', error);
      const currentSession = data?.session || null;
      setSession(currentSession);
      if (currentSession?.user) {
        await loadOrCreateProfile(currentSession.user);
      } else {
        setProfile(null);
      }
      if (active) setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (nextSession?.user) {
        // Avoid deadlocking inside onAuthStateChange by deferring DB fetch
        setTimeout(() => {
          if (active) loadOrCreateProfile(nextSession.user);
        }, 0);
      } else {
        setProfile(null);
        setSyncError('');
      }
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, [loadOrCreateProfile]);

  const signUp = async ({ fullName, email, password }) => {
    if (!supabase) return { error: { message: 'Supabase is not configured yet.' } };
    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: cleanName,
        },
      },
    });

    return { data, error };
  };

  const signIn = async ({ email, password }) => {
    if (!supabase) return { error: { message: 'Supabase is not configured yet.' } };
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    return { data, error };
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
    setSyncError('');
  };

  const refreshProfile = useCallback(async () => {
    if (session?.user) {
      await loadOrCreateProfile(session.user);
    }
  }, [session, loadOrCreateProfile]);

  const saveCompletedLessons = useCallback(
    async (nextLessons) => {
      const userId = session?.user?.id;
      if (!supabase || !userId) return { error: { message: 'Not signed in.' } };

      const unique = Array.from(new Set(nextLessons));
      setProfile((prev) => (prev ? { ...prev, completed_lessons: unique } : prev));

      const { error } = await supabase
        .from('profiles')
        .update({
          completed_lessons: unique,
          last_seen_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (error) {
        console.error('Failed to save completed lessons:', error);
        setSyncError('Could not save your progress to the database. Please try again.');
        return { error };
      }

      setSyncError('');
      return { error: null };
    },
    [session]
  );

  const user = session?.user || null;
  const isAdmin = profile?.role === 'admin';
  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'Young Coder';

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        displayName,
        isAdmin,
        loading,
        syncError,
        isConfigured: isSupabaseConfigured,
        signUp,
        signIn,
        signOut,
        refreshProfile,
        saveCompletedLessons,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
