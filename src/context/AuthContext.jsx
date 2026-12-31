import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, isApiConfigured, profilesApi } from '../api/index.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(isApiConfigured);
  const [syncError, setSyncError] = useState('');

  const loadOrCreateProfile = useCallback(async (authUser) => {
    if (!authUser) {
      setProfile(null);
      return null;
    }

    const { data, error } = await profilesApi.getById(authUser.id);
    if (error) {
      console.error('Failed to load profile:', error);
      setSyncError(error.message);
      return null;
    }

    let activeProfile = data;

    if (!activeProfile) {
      const fallbackName =
        (authUser.user_metadata?.full_name || '').trim() ||
        (authUser.email || 'Student').split('@')[0];

      const { data: inserted, error: insertError } = await profilesApi.createStudentProfile({
        id: authUser.id,
        fullName: fallbackName,
        email: authUser.email,
      });

      if (insertError) {
        console.error('Failed to create fallback profile:', insertError);
        setSyncError(insertError.message);
        return null;
      }
      activeProfile = inserted;
    }

    setSyncError('');
    setProfile(activeProfile);

    // Update last_seen_at in the background without blocking UI
    profilesApi.touchLastSeen(authUser.id).then(({ error: touchError }) => {
      if (touchError) console.warn('Could not update last_seen_at:', touchError.message);
    });

    return activeProfile;
  }, []);

  useEffect(() => {
    if (!isApiConfigured) {
      setLoading(false);
      return undefined;
    }

    let active = true;

    authApi.getSession().then(async ({ session: currentSession, error }) => {
      if (!active) return;
      if (error) console.error('Error getting session:', error);
      setSession(currentSession);
      if (currentSession?.user) {
        await loadOrCreateProfile(currentSession.user);
      } else {
        setProfile(null);
      }
      if (active) setLoading(false);
    });

    const listener = authApi.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (nextSession?.user) {
        // Defer DB fetch to avoid blocking inside auth state callback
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
      listener.unsubscribe();
    };
  }, [loadOrCreateProfile]);

  const signUp = ({ fullName, email, password }) =>
    authApi.signUp({ fullName, email, password });

  const signIn = ({ email, password }) =>
    authApi.signIn({ email, password });

  const signOut = async () => {
    await authApi.signOut();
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
      if (!userId) return { error: { message: 'Not signed in.' } };

      const unique = Array.from(new Set(nextLessons));
      setProfile((prev) => (prev ? { ...prev, completed_lessons: unique } : prev));

      const { error } = await profilesApi.updateCompletedLessons(userId, unique);
      if (error) {
        console.error('Failed to save completed lessons:', error);
        setSyncError(error.message);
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
        isConfigured: isApiConfigured,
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
