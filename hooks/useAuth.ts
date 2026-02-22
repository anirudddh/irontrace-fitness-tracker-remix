import { useState, useEffect, useCallback } from 'react';
import { blink } from '@/lib/blink';

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: any | null;
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    user: null,
  });

  useEffect(() => {
    const unsubscribe = blink.auth.onAuthStateChanged((state) => {
      setAuthState({
        isAuthenticated: state.isAuthenticated,
        isLoading: state.isLoading,
        user: state.user ?? null,
      });
    });
    return unsubscribe;
  }, []);

  const signIn = useCallback(async () => {
    try {
      await blink.auth.signInWithGoogle();
    } catch (error) {
      console.log('Sign-in error:', error);
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await blink.auth.signOut();
    } catch (error) {
      console.log('Sign-out error:', error);
    }
  }, []);

  return {
    ...authState,
    signIn,
    signOut,
  };
}
