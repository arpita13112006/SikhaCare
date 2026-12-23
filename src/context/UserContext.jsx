import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const UserContext = createContext();

const EMPTY_USER = {
  id: '',
  name: '',
  email: '',
  mode: 'Girl Mode',
  isLoggedIn: false,
  accessToken: ''
};

function normalizeMode(mode) {
  if (!mode) return 'Girl Mode';
  if (String(mode).toLowerCase().includes('girl')) return 'Girl Mode';
  return 'Woman Mode';
}

function mapSessionToUser(session, fallbackMode) {
  const authUser = session?.user;
  if (!authUser) return EMPTY_USER;

  const meta = authUser.user_metadata || {};
  return {
    id: authUser.id,
    name: meta.name || authUser.email?.split('@')[0] || 'Friend',
    email: authUser.email || '',
    mode: normalizeMode(meta.mode || fallbackMode),
    isLoggedIn: true,
    accessToken: session.access_token || ''
  };
}

function syncAccessToken(token) {
  try {
    if (token) {
      localStorage.setItem('sakhi_access_token', token);
    } else {
      localStorage.removeItem('sakhi_access_token');
    }
  } catch {
    // Ignore storage quota/privacy errors
  }
}

export function UserProvider({ children }) {
  const [user, setUser] = useState(EMPTY_USER);
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const currentSession = data?.session || null;
      setSession(currentSession);
      setUser(mapSessionToUser(currentSession));
      syncAccessToken(currentSession?.access_token || '');
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession || null);
      setUser(mapSessionToUser(nextSession));
      syncAccessToken(nextSession?.access_token || '');
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  /**
   * Signs in via Supabase Auth and enforces permanent Girl Mode / Woman Mode binding.
   */
  const login = useCallback(async ({ email, password, mode }) => {
    if (!supabase) {
      return {
        success: false,
        error: 'Supabase Auth is not configured yet. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your root .env file.'
      };
    }

    const cleanEmail = (email || '').trim().toLowerCase();
    const selectedMode = normalizeMode(mode);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password
    });

    if (error) {
      return {
        success: false,
        error: error.message || 'Invalid email or password.'
      };
    }

    const metaMode = data?.user?.user_metadata?.mode;
    const registeredMode = metaMode ? normalizeMode(metaMode) : selectedMode;

    if (metaMode && registeredMode !== selectedMode) {
      await supabase.auth.signOut();
      syncAccessToken('');
      return {
        success: false,
        error: `Access Denied: This account is permanently registered as "${registeredMode}". You are not allowed to log in under "${selectedMode}".`
      };
    }

    const activeSession = data?.session || null;
    const loggedInUser = mapSessionToUser(activeSession, registeredMode);
    setSession(activeSession);
    setUser(loggedInUser);
    syncAccessToken(activeSession?.access_token || '');

    return {
      success: true,
      mode: loggedInUser.mode,
      user: loggedInUser,
      session: activeSession
    };
  }, []);

  /**
   * Registers a new user in Supabase Auth and locks their chosen mode in user_metadata.
   */
  const register = useCallback(async ({ name, email, mode, password }) => {
    if (!supabase) {
      return {
        success: false,
        error: 'Supabase Auth is not configured yet. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your root .env file.'
      };
    }

    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanName = (name || '').trim() || 'Friend';
    const selectedMode = normalizeMode(mode);

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          name: cleanName,
          mode: selectedMode
        }
      }
    });

    if (error) {
      return {
        success: false,
        error: error.message || 'Could not create your account.'
      };
    }

    const activeSession = data?.session || null;
    if (!activeSession) {
      // Email confirmation is enabled in Supabase project settings
      return {
        success: true,
        requiresConfirmation: true,
        mode: selectedMode,
        message: 'Account created! Please check your email to confirm your account, then log in.'
      };
    }

    const newUser = mapSessionToUser(activeSession, selectedMode);
    setSession(activeSession);
    setUser(newUser);
    syncAccessToken(activeSession.access_token || '');

    return {
      success: true,
      requiresConfirmation: false,
      mode: newUser.mode,
      user: newUser,
      session: activeSession
    };
  }, []);

  const logout = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setSession(null);
    setUser(EMPTY_USER);
    syncAccessToken('');
  }, []);

  return (
    <UserContext.Provider
      value={{
        user,
        session,
        accessToken: session?.access_token || '',
        authLoading,
        isSupabaseConfigured,
        login,
        register,
        logout
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
