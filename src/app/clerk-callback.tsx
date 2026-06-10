import { useEffect } from 'react';
import { router } from 'expo-router';
import { useAuth } from '@clerk/expo';

export default function OAuthCallback() {
  const { isSignedIn, isLoaded } = useAuth();

  useEffect(() => {
    if (isLoaded) {
      if (isSignedIn) {
        router.replace('/');
      } else {
        router.replace('/onboarding');
      }
    }
  }, [isLoaded, isSignedIn]);

  return null;
}