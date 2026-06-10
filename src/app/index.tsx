import { Text, View, TouchableOpacity, StyleSheet } from 'react-native';
import { Link, Redirect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@clerk/expo';
import { useLanguageStore } from '@/store/language-store';
import { colors } from '@/constants/theme';

export default function HomeScreen() {
  const { isSignedIn, isLoaded } = useAuth();
  const { selectedLanguageCode, clearSelection } = useLanguageStore();

  if (!isLoaded) {
    return null;
  }

  if (!isSignedIn) {
    return <Redirect href="/onboarding" />;
  }

  if (!selectedLanguageCode) {
    return <Redirect href="/language-selection" />;
  }

  const handleClearLanguage = async () => {
    await clearSelection();
  };

  return (
    <View className="screen flex-1 items-center justify-center px-6">
      <Text className="text__brand mb-2">lingua</Text>
      <Text className="text__h1 text-text-primary mb-1">Design System</Text>
      <Text className="text__body-md text-text-secondary text-center mb-6">
        Poppins typography, Lingua colors, and NativeWind utilities are ready.
      </Text>
      <View className="flex-row gap-2 mb-6">
        <View className="size-10 rounded-full bg-lingua-purple" />
        <View className="size-10 rounded-full bg-lingua-blue" />
        <View className="size-10 rounded-full bg-lingua-green" />
        <View className="size-10 rounded-full bg-streak" />
      </View>
      <Link href="/onboarding" className="text__h4 text-lingua-purple underline">
        View Onboarding Screen
      </Link>
      <Link href="/language-selection" asChild>
        <TouchableOpacity style={styles.languageButton} activeOpacity={0.85}>
          <Text style={styles.languageButtonText}>Choose language</Text>
          <Ionicons name="chevron-forward" size={18} color="#fff" />
        </TouchableOpacity>
      </Link>
      <TouchableOpacity style={styles.testButton} onPress={handleClearLanguage}>
        <Text style={styles.testButtonText}>Clear language (test)</Text>
      </TouchableOpacity>
      <Text className="text__caption text-text-secondary mt-4">
        Primary palette · {colors.primary.purple}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  languageButton: {
    backgroundColor: colors.primary.purple,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
  },
  languageButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  testButton: {
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#F5F5F7',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  testButtonText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '600',
  },
});
