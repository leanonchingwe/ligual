import { Text, View } from 'react-native';
import { Link, Redirect } from 'expo-router';
import { useAuth } from '@clerk/expo';

import { colors } from '@/constants/theme';

export default function HomeScreen() {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return null;
  }

  if (!isSignedIn) {
    return <Redirect href="/onboarding" />;
  }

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
      <Text className="text__caption text-text-secondary mt-4">
        Primary palette · {colors.primary.purple}
      </Text>
    </View>
  );
}
