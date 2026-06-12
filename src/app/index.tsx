 import { Redirect } from 'expo-router';
import { useAuth } from '@clerk/expo';
import { useLanguageStore } from '@/store/language-store';

export default function HomeScreen() {
  const { isSignedIn, isLoaded } = useAuth();
  const { selectedLanguageCode } = useLanguageStore();

  if (!isLoaded) {
    return null;
  }

  if (!isSignedIn) {
    return <Redirect href="/onboarding" />;
  }

  if (!selectedLanguageCode) {
    return <Redirect href="/language-selection" />;
  }

  return <Redirect href="/(tabs)" />;
}  