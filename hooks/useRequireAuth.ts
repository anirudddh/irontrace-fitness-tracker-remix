import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useAuthContext } from '@/contexts/AuthContext';

// Returns a wrapper function that checks auth before executing an action.
// If not authenticated, redirects to sign-in screen.
// Usage: const requireAuth = useRequireAuth();
//        requireAuth(() => { doSomething() });
export function useRequireAuth() {
  const { isAuthenticated } = useAuthContext();
  const router = useRouter();

  const requireAuth = useCallback(
    (action: () => void) => {
      if (!isAuthenticated) {
        router.push('/auth/sign-in');
        return;
      }
      action();
    },
    [isAuthenticated, router]
  );

  return requireAuth;
}
